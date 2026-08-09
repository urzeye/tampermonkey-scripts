# 插件 API（预留口子）

> 第一期仅提供加载器，**无管理 UI**。内置模块与插件共用 [MODULE_PROTOCOL.md](./MODULE_PROTOCOL.md) 契约。  
> **当前版本**：v1.2.0（能力如下，请勿按「完整插件平台」理解）。

## 已实现

| 能力 | 说明 |
| --- | --- |
| 全局注册表 | `unsafeWindow` / `window` 上的 `__LINUXDO_MOYU_PLUGINS__` 数组 |
| 加载时机 | 内置模块 `addModule` 之后、`start()` 之前快照读取 |
| 校验 | `name` 非空字符串；与已注册模块重名则跳过并 `console.warn` |
| 错误隔离 | 单条插件 load/init/render 异常打日志，不拖垮主脚本 |
| 静态 `style` | 随 `collectStyles` 在 `start → injectBaseStyle` 注入（须在主脚本 start 前 push） |
| 生命周期 | `preProc` / `init` / `postProc` / `onApply` / `render` / `teardown`（有则调用） |

## 尚未实现 / 限制

| 项 | 现状 |
| --- | --- |
| 插件 `settings` 进设置面板 | ❌ 面板仍硬编码；声明了也不会出 UI |
| 插件默认值自动写入 `script.normal` | ❌ `collectSettingsFromModules` 结果目前只保留 registry，未合并进运行时配置 |
| 独立 `pluginSettings` 存储桶 | ❌ 未做 |
| 插件管理开关 UI | ❌ 明确非目标 |
| 页面控制台直接读 `__LDMY__` | ⚠️ 挂在脚本沙箱 `window`；Tampermonkey 有 grant 时，页面 DevTools 不一定能直接看到。调试请在脚本上下文查看，或后续再挂 `unsafeWindow` |

示例里的 `settings` 字段是**协议预留**，便于后续接线；**现在请只依赖 `init` / `render` 等生命周期**，不要假设开关会出现在摸鱼设置里。

## 注册

在主脚本运行前（建议 `@run-at document-start` 的另一用户脚本）写入：

```js
// ==UserScript==
// @name         LDMY Demo Plugin
// @match        https://linux.do/*
// @run-at       document-start
// ==/UserScript==

const g = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
g.__LINUXDO_MOYU_PLUGINS__ = g.__LINUXDO_MOYU_PLUGINS__ || [];
g.__LINUXDO_MOYU_PLUGINS__.push({
  name: 'DemoPlugin',
  title: '示例插件',
  version: '0.1.0',
  type: 'plugin',
  meta: { author: 'you' },
  // settings: 协议预留，v1.2.0 不会进面板 / 不会自动合并 defaults
  style: `/* optional，start 前 push 才会注入 */`,
  styleOrder: 400,
  init(script) {
    console.info('[DemoPlugin] init', script);
  },
  render(script, ctx) {
    // 须幂等
  },
});
```

## 规则

1. `name` 必填且不与内置模块重名。
2. 单插件异常不会拖垮主脚本。
3. 静态 `style` 在 `start → injectBaseStyle` 时注入；请在主脚本 `start` 前完成 push。
4. 公共 API 变更应记入发版说明；全局键名 `__LINUXDO_MOYU_PLUGINS__` 视为稳定。

## 调试

主脚本会尝试挂 `window.__LDMY__` 指向 ScriptHost 实例（见上方限制）。
