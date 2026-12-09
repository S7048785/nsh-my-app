# Tailwind 类名补全（VS Code）

让 VS Code 的 **Tailwind CSS IntelliSense** 插件在 NSH 项目里提供 `class` 补全。

## 为什么默认不生效

两个原因叠加：

1. **插件找不到锚点。** Tailwind IntelliSense v0.14+ 走 v4 的 CSS-first 配置，它会去找一个含有 `@import "tailwindcss"` 的 CSS 文件来确认「这是 Tailwind 项目」。项目里既没有 CSS 也没有 `tailwind.config.js`，插件就完全不工作。
2. **NSH 的 Tailwind 不是 Tailwind 构建链。** NSH 用 Rust 原生实现了 Tailwind 4 的一个子集，类名在打包时被解析成原生样式，全程没有 PostCSS / npm 包。所以插件即使配好了，也只是按 Tailwind 的通用知识提示，并不知道 NSH 实际支持哪些类。

**tsconfig.json 与这件事无关**，它只管 TypeScript 类型（`.nsh/types` 的解析），插件不读。

## 方案

思路：给插件造一份**只服务编辑器的字典**，不参与构建。

### 1. `.vscode/tailwind.css`

```css
/* 只给 VS Code 的 Tailwind CSS IntelliSense 看，不参与 NSH 构建。 */
@import "tailwindcss";

@theme {
  --color-background: #ffffff;
  --color-foreground: #0a0a0a;
  --color-primary: #171717;
  --color-primary-foreground: #fafafa;
  --color-muted: #f5f5f5;
  --color-muted-foreground: #737373;
  --color-border: #e5e5e5;
  /* 其余 token 见实际文件 */
  --radius: 0.625rem;
}
```

- `@import "tailwindcss"` 是让插件识别项目的开关。
- `@theme` 里声明 `nsh.json` 的 `"theme"` token，`bg-primary`、`text-muted-foreground` 才有补全。
- 色值只影响色块预览的观感，**不影响补全**——补全靠的是 token 名字。真实颜色以 `nsh.json` 的 `"theme"` 为准。
- token 名字的权威来源是 `.nsh/types/nsh/tokens.d.ts`（`nsh` 从 `nsh.json` 生成的），要加 token 照它抄。

### 2. `.vscode/settings.json`

```json
{
  "tailwindCSS.experimental.configFile": ".vscode/tailwind.css",
  "tailwindCSS.classAttributes": ["class", "classList", "className"],
  "tailwindCSS.experimental.classRegex": [
    ["class=\\{([^}]*)\\}", "[\"'`]([^\"'`]*)[\"'`]"],
    ["classList=\\{([^}]*)\\}", "[\"'`]([^\"'`]*)[\"'`]"]
  ]
}
```

- `configFile`：把插件指向上面的 CSS。改完要 `Ctrl+Shift+P` → **Reload Window**。
- `classAttributes`：NSH 用 `class`，不是 React 的 `className`，必须显式声明，否则不认。
- `classRegex`：从 `class={cond ? "a" : "b"}` 这类表达式里抠字符串字面量。项目里大量这种写法（如 `BottomTabBar` 的选中态）。

## 验证是否生效

1. `Ctrl+Shift+P` → `Tailwind CSS: Show Output`，确认加载了 `.vscode/tailwind.css`。
2. 在 `class="` 后面敲 `bg-`，应出现补全。
3. 插件版本需 **≥ 0.14.3** 才支持 v4 的 CSS 配置。

## 局限（重要）

**补全会建议 NSH 不支持的类。** 插件按 Tailwind 4 全集提示，NSH 只实现有原生语义的子集。下面这些会被提示但 NSH 拒绝：

- `peer-*` 变体
- 伪元素 `before:` / `after:`
- 任意属性 `[mask-type:luminance]`
- NSH 没有原生语义的其他工具类

反过来，NSH 支持的 `pb-[env(safe-area-inset-bottom)]`、`pb-[calc(env(safe-area-inset-bottom)+8px)]` 这类任意值写法，插件也认。

**所以补全不能当正确性保证。** 权威校验在打包阶段：

| 命令 | 是否检查类名 |
| --- | --- |
| `nsh check` | **不查**，只做 TypeScript 类型检查 |
| `nsh test` / `nsh run` / `nsh build` | **查**，报 `warn App.tsx:5:22: unknown class 'bg-chart-up'`（文件 + 行 + 列） |

注意未知类名只是**警告不是错误**，构建照过。所以 `nsh test` 的输出要主动看一眼。

## 排错

| 现象 | 处理 |
| --- | --- |
| 补全完全不出现 | `Show Output` 看有没有加载 CSS；没加载就检查 `configFile` 路径（相对工作区根目录） |
| 提示「无法解析 `@import "tailwindcss"`」 | 部分环境需要项目里装一份 `tailwindcss` 才肯解析 |
| 只提示通用类，没有 `bg-primary` | `@theme` 里的 token 名写错，或 `--color-` 前缀漏了 |
| `class` 里的表达式不提示 | 检查 `classRegex` 是否被覆盖 |

### 退路：`tailwind.config.js`

如果 CSS 方案始终不亮，可以退回 v3 模式：加一个 `tailwind.config.js`（`content` 指向 `./App.tsx`、`./src/**/*.{ts,tsx}`，`theme.extend.colors` 写 token），并删掉 `configFile` 那行。

代价：插件按 **Tailwind 3** 的知识补全，v4 新语法（`bg-linear-to-r`、`rounded-(--radius)`）不会提示。所以只作为退路。

## 相关

- 主题 token 定义：`nsh.json` 的 `"theme"`；生成产物 `.nsh/types/nsh/tokens.d.ts`
- 运行时读 token：`token("primary")`，返回 `#rrggbbaa`
- 安全区写法：`pb-[env(safe-area-inset-bottom)]`，加额外内距用 `pb-[calc(env(safe-area-inset-bottom)+8px)]`
