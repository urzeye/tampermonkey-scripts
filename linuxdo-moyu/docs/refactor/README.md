# linuxdo-moyu 重构文档索引

> 状态：计划中（仅文档，未改业务代码）  
> 基线版本：v1.1.35（`linuxdo-moyu.user.js` ≈ 9099 行）  
> 决策日期：2026-08-09

本目录存放 **LINUX DO 优化摸鱼体验** 的结构化重构计划。执行时以本目录为准；完成一项任务即 commit 一次。

## 文档列表

| 文件 | 说明 |
| --- | --- |
| [PLAN.md](./PLAN.md) | 总计划：目标、约束、阶段、发布策略、风险 |
| [MODULE_PROTOCOL.md](./MODULE_PROTOCOL.md) | 内部模块协议 + 插件扩展口子设计 |
| [DIRECTORY.md](./DIRECTORY.md) | 目标目录树、Rollup 产物、@require 形态 |
| [tasks.csv](./tasks.csv) | 可勾选任务拆分（CSV，可用表格软件打开） |
| [REGRESSION.md](./REGRESSION.md) | 每阶段提交前的回归检查清单 |

## 已拍板决策

1. **发布形态**：开发多文件 + **Rollup 构建**；同时支持 **主文件 + @require**（本地/调试）与 **单文件 bundle**（Greasy Fork / 多数用户）。
2. **CSS**：连同逻辑一起拆，但**分阶段**；每完成一项可独立验证的任务就 commit。
3. **构建工具**：**Rollup** 管理打包、UserScript banner、CSS 内联。
4. **插件**：第一期以**内部模块化**为主；协议层**预留插件口子**，不做插件市场/管理 UI（可列为后期任务）。

## 快速阅读顺序

1. `PLAN.md` §目标与非目标  
2. `MODULE_PROTOCOL.md` §Module 契约  
3. `DIRECTORY.md` §目标结构  
4. `tasks.csv` 按 `phase` / `order` 执行  

## 相关参考

- 现行脚本：[`../../linuxdo-moyu.user.js`](../../linuxdo-moyu.user.js)
- 架构参考（NGA）：[`../../demo.js`](../../demo.js)
- 仓库已有 `@require` 先例：[`../../../lib/`](../../../lib/)
