import { expect, open, test } from "nsh/test";

test("switches between the four tabs", async () => {
  const app = await open("./App.tsx", { platform: "android" });

  // 默认停在 feed
  expect(app.shows("id:page-feed")).toBe(true);
  expect(app.shows("id:page-dashboard")).toBe(false);
  expect(app.shows("id:page-tasks")).toBe(false);
  expect(app.shows("id:page-my")).toBe(false);

  await app.press("id:tab-dashboard");
  expect(app.shows("id:page-dashboard")).toBe(true);
  expect(app.shows("id:page-feed")).toBe(false);

  await app.press("id:tab-tasks");
  expect(app.shows("id:page-tasks")).toBe(true);
  expect(app.shows("id:page-dashboard")).toBe(false);

  await app.press("id:tab-my");
  expect(app.shows("id:page-my")).toBe(true);
  expect(app.shows("id:page-tasks")).toBe(false);

  // 回到第一个 tab
  await app.press("id:tab-feed");
  expect(app.shows("id:page-feed")).toBe(true);
  expect(app.shows("id:page-my")).toBe(false);
});

test("switches the appearance from the My page", async () => {
  const app = await open("./App.tsx", { platform: "android" });

  await app.press("id:tab-my");

  // 默认跟随系统
  expect(app.accessibility("id:theme-system")?.selected).toBe(true);
  expect(app.accessibility("id:theme-dark")?.selected).toBe(false);
  const lightBg = app.viewStyle("id:root")?.backgroundColor;

  await app.press("id:theme-dark");
  expect(app.accessibility("id:theme-dark")?.selected).toBe(true);
  expect(app.accessibility("id:theme-system")?.selected).toBe(false);

  // 切换真的改了外观：根视图的背景色跟着主题 token 变
  const darkBg = app.viewStyle("id:root")?.backgroundColor;
  expect(darkBg).not.toBe(lightBg);

  await app.press("id:theme-light");
  expect(app.accessibility("id:theme-light")?.selected).toBe(true);
  expect(app.accessibility("id:theme-dark")?.selected).toBe(false);

  await app.press("id:theme-system");
  expect(app.accessibility("id:theme-system")?.selected).toBe(true);
});
