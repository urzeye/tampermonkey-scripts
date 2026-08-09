# linuxdo-moyu 重构文档索引

> **状态**：源码已模块化落地（v1.2.0）  
> **基线**：v1.1.35 单文件巨石（约 9k 行）  
> **当前**：`src/` + Rollup → `dist/linuxdo-moyu.user.js`（与根目录同名文件同步）  
> **决策日期**：2026-08-09

本目录记录 **LINUX DO 优化摸鱼体验** 的结构化重构计划与实现差异。任务跟踪见 `tasks.csv`。

## 落地情况（摘要）

| 项 | 状态 |
| --- | --- |
| Rollup 单文件发布 | ✅ `npm run build` → dist + 根目录同步 |
| CSS 拆分 | ✅ `styles/` + `excel-mode/styles/` |
| 功能模块迁入 `src/modules/` | ✅ 内置模块均已拆出 |
| Excel 门面拆分 | ✅ chrome / themes / grid / horizon / lifecycle |
| 插件加载口子 | ✅ `loadPluginsFromGlobal`（无管理 UI） |
| 设置面板 registry 全驱动 | ⚠️ **hybrid**：有 `settings-registry`，面板 HTML 仍主要在 `core/script.js` 硬编码 |
| 快捷键完全模块化 | ⚠️ **hybrid**：有 `shortcuts` 收集器，主路径仍是 core `switch`；模块尚未声明 `shortcuts` |
| 显示类 DisplayFlags 独立模块 | ⚠️ 仍由 core `applyBodyFlags` 统一处理 |
| Excel `panelSection` / Ban `panelExtra` | ⚠️ 协议已定义，实现未接；子面板仍在 core |
| `@require` 多文件调试构建 | ❌ 未做（仅 bundle） |
| dark.css 变量收敛 | ❌ 已取消（`tasks.csv` T060 cancelled） |

用户行为目标：相对 v1.1.35 **功能兼容**（存储 key、默认值语义、快捷键保持）。细节以代码与 `REGRESSION.md` 为准。

## 文档列表

| 文件 | 说明 |
| --- | --- |
| [PLAN.md](./PLAN.md) | 总计划：目标、约束、阶段、发布策略、风险 |
| [MODULE_PROTOCOL.md](./MODULE_PROTOCOL.md) | 内部模块协议 + 插件扩展口子设计 |
| [DIRECTORY.md](./DIRECTORY.md) | 目标树 / **as-built 实际树**、Rollup 产物 |
| [PLUGIN_API.md](./PLUGIN_API.md) | 插件加载口子（当前能力与限制） |
| [tasks.csv](./tasks.csv) | 任务拆分与状态 |
| [REGRESSION.md](./REGRESSION.md) | 回归检查清单 |

## 已拍板决策（仍有效）

1. **发布形态**：开发多文件源码 + **Rollup 单文件 bundle**（Greasy Fork / 默认安装）。`@require` 调试构建为可选，**本轮未交付**。
2. **CSS**：随逻辑拆分；不强制一次性变量化 dark。
3. **构建工具**：**Rollup**（metablock banner + CSS 字符串插件 + 同步根目录 user.js）。
4. **插件**：内部模块化为主；保留加载口子，**不做**插件市场/管理 UI。插件 `settings` 进主面板为后续工作（见 PLUGIN_API）。

## 快速阅读顺序

1. 本文「落地情况」  
2. `DIRECTORY.md` § as-built  
3. `MODULE_PROTOCOL.md`（契约；实现差异见清单）  
4. `tasks.csv`（含 `partial` 项）  

## 相关参考

- 发布脚本：[`../../dist/linuxdo-moyu.user.js`](../../dist/linuxdo-moyu.user.js) / [`../../linuxdo-moyu.user.js`](../../linuxdo-moyu.user.js)
- 源码入口：[`../../src/main.js`](../../src/main.js)
- 仓库 `@require` 先例（未接入本脚本）：[`../../../lib/`](../../../lib/)
