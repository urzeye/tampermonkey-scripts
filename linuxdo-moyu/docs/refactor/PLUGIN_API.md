# 插件 API（预留口子）

> 第一期仅提供加载器，**无管理 UI**。内置模块与插件共用 [MODULE_PROTOCOL.md](./MODULE_PROTOCOL.md) 契约。

## 注册

在主脚本运行前（或同页其它用户脚本）写入：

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
  settings: [
    { type: 'normal', key: 'demoPluginEnabled', default: true, label: '示例插件', group: 'enhance' },
  ],
  style: `/* optional */`,
  styleOrder: 400,
  init(script) {
    console.info('[DemoPlugin] init', script.normal);
  },
  render(script, ctx) {
    // idempotent DOM tweaks
  },
});
```

## 规则

1. `name` 必填且不与内置模块重名。
2. 单插件异常不会拖垮主脚本。
3. 静态 `style` 在 `start → injectBaseStyle` 时注入；请在主脚本 `start` 前完成 push。
4. 公共 API 变更会记入 changelog；全局键名 `__LINUXDO_MOYU_PLUGINS__` 视为稳定。

## 调试

主脚本会挂 `window.__LDMY__` 指向 ScriptHost 实例（若页面未冻结）。
