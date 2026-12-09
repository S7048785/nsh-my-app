#!/usr/bin/env node
// dev.mjs — 一条命令跑起 nsh 项目的 Android 热更新（自动连 MuMu，必要时自动开机）
//
//   node dev.mjs              在项目根执行（默认当前目录）
//   node dev.mjs -p <项目>     指定别的项目目录
//   node dev.mjs -v 1          指定 MuMu 实例索引
//   bun dev.mjs               同样可用
//
// 可用环境变量覆盖：
//   NSH_BIN        nsh 可执行文件（默认 PATH，其次 D:\XueXi\nsh\bin\nsh.exe）
//   ADB_BIN        adb（默认 %ANDROID_HOME%\platform-tools\adb.exe，其次 PATH）
//   MUMU_MANAGER   MuMuManager.exe

import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const DEFAULTS = {
  nsh: "D:\\XueXi\\nsh\\bin\\nsh.exe",
  manager: "E:\\Application\\MuMuPlayer\\nx_main\\MuMuManager.exe",
  port: 7555,
  waitEmulator: 90,
  waitDevice: 24,
};

const opt = { project: process.cwd(), vm: null, target: "android" };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "-p" || a === "--project") opt.project = argv[++i];
  else if (a === "-v" || a === "--vm") opt.vm = argv[++i];
  else if (a === "-t" || a === "--target") opt.target = argv[++i];
  else if (a === "-h" || a === "--help") { usage(); process.exit(0); }
  else if (!a.startsWith("-")) opt.project = a;
}
opt.project = path.resolve(opt.project);

function usage() {
  console.log(`用法: node dev.mjs [选项]
  -p, --project <目录>   项目目录（默认当前目录）
  -v, --vm <索引>        MuMu 实例索引（默认：已启动的那个，否则主实例）
  -t, --target <目标>    默认 android`);
}

const say = (m) => console.log(`\x1b[36m>\x1b[0m ${m}`);
const bad = (m) => { console.error(`\x1b[31mx\x1b[0m ${m}`); process.exit(1); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function which(cmd) {
  const r = spawnSync("where", [cmd], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.split(/\r?\n/)[0].trim() : null;
}

function pickNsh() {
  if (process.env.NSH_BIN && existsSync(process.env.NSH_BIN)) return process.env.NSH_BIN;
  if (existsSync(DEFAULTS.nsh)) return DEFAULTS.nsh;
  return which("nsh") ?? bad("找不到 nsh：设 NSH_BIN，或把 D:\\XueXi\\nsh\\bin 加进 PATH");
}

function pickAdb() {
  if (process.env.ADB_BIN && existsSync(process.env.ADB_BIN)) return process.env.ADB_BIN;
  if (process.env.ANDROID_HOME) {
    const p = path.join(process.env.ANDROID_HOME, "platform-tools", "adb.exe");
    if (existsSync(p)) return p;
  }
  return which("adb") ?? bad("找不到 adb：设 ANDROID_HOME 或 ADB_BIN");
}

function pickManager() {
  if (process.env.MUMU_MANAGER && existsSync(process.env.MUMU_MANAGER)) return process.env.MUMU_MANAGER;
  return existsSync(DEFAULTS.manager) ? DEFAULTS.manager : null;
}

function vmList(manager) {
  const r = spawnSync(manager, ["info", "-v", "all"], { encoding: "utf8" });
  if (r.status !== 0 || !r.stdout) return null;
  try {
    return Object.values(JSON.parse(r.stdout));
  } catch {
    return null;
  }
}

const adb = pickAdb();
const nsh = pickNsh();

let port = DEFAULTS.port;
const manager = pickManager();

if (!manager) {
  say(`没找到 MuMuManager，跳过开机检测，直接连 127.0.0.1:${port}`);
} else {
  let vms = vmList(manager);
  if (!vms) bad("MuMuManager 读取实例信息失败");

  let vm = opt.vm
    ? vms.find((v) => String(v.index) === String(opt.vm))
    : vms.find((v) => v.is_android_started === true) ?? vms.find((v) => v.is_main === true);
  if (!vm) bad(`找不到 MuMu 实例${opt.vm ? `（索引 ${opt.vm}）` : ""}`);

  if (!vm.is_android_started) {
    const idx = String(vm.index);
    say(`启动模拟器（实例 ${idx}）…`);
    spawnSync(manager, ["control", "-v", idx, "launch"], { stdio: "ignore" });
    for (let i = 0; i < DEFAULTS.waitEmulator; i++) {
      await sleep(2000);
      vms = vmList(manager);
      vm = vms?.find((v) => String(v.index) === idx);
      if (vm?.is_android_started) break;
    }
    if (!vm?.is_android_started) bad(`模拟器 ${DEFAULTS.waitEmulator} 秒内没起来`);
    say("模拟器已启动");
  }

  if (vm.adb_port) port = vm.adb_port;
}

const serial = `127.0.0.1:${port}`;
say(`连接 ${serial}`);
spawnSync(adb, ["connect", serial], { encoding: "utf8" });

let ready = false;
for (let i = 0; i < DEFAULTS.waitDevice * 1.5; i++) {
  const out = spawnSync(adb, ["devices"], { encoding: "utf8" }).stdout ?? "";
  if (new RegExp(`${serial.replace(/\./g, "\\.")}\\s+device`).test(out)) {
    ready = true;
    break;
  }
  await sleep(800);
  spawnSync(adb, ["connect", serial], { encoding: "utf8" });
}
if (!ready) bad(`设备没就绪：adb devices 里看不到 ${serial}`);

if (!existsSync(path.join(opt.project, "nsh.json"))) {
  console.log(`\x1b[33m!\x1b[0m ${opt.project} 里没有 nsh.json，确认这是 nsh 项目目录`);
}

say(`设备就绪 ${serial}`);
say(`热更新启动：${opt.project}  （保存即生效，Ctrl+C 退出）`);

const child = spawn(nsh, ["run", opt.project, "--target", opt.target, "--device", serial], {
  stdio: "inherit",
});

const stop = () => child.kill();
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

child.on("exit", (code, signal) => process.exit(signal ? 0 : (code ?? 0)));
