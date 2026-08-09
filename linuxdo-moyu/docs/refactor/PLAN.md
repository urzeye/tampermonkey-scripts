# linuxdo-moyu 重构总计划

> **文档状态（v1.2.0）**：主路径（源码拆分 + Rollup 单文件 + 模块迁移）已落地。  
> 面板 registry 全驱动、快捷键完全模块化、`@require` dev 构建等仍为 **hybrid / 未做**——以 [README.md](./README.md) 与 `tasks.csv` 为准。  
> 下文阶段描述保留为历史规划，出口勾选见各 Phase 注释。


## 1. 背景

`linuxdo-moyu.user.js` 从约 3k 行膨胀到约 9.1k 行。体量构成大致为：

| 区块 | 约行数 | 说明 |
| ---: | ---: | --- |
| CSS（`injectBaseStyle` 内联大字符串） | ~5700 | 最大噪音源 |
| 功能模块对象 | ~1760 | 已有薄协议 `init/onApply/render` |
| 核心类 UI / 管线 / 快捷键 | ~1000 | 设置面板与开关中心化 |
| 工具 + 常量 + 资源 | ~370 | 含 Excel base64、赞赏图 |
| 入口 | ~40 | `addModule` + `start` |

有效 JS 逻辑约 3.0～3.5k 行；「看起来一万行」主要是 **CSS 绑架核心类** + **设置/面板/快捷键未模块化**。

灵感来源 [NGA 优化摸鱼体验](https://greasyfork.org/zh-CN/scripts/393991)（本地 `demo.js`）：更完整的模块契约（setting/style/生命周期自描述）、资源外置、以及可选插件层。Discourse 的 DOM/主题复杂度高于 NGA，**总行数不会 magically 降到 NGA 水平**；目标是可维护性与变更局部性。

## 2. 目标

1. **开发可导航**：按模块/样式文件定位，而不是在 9k 行单文件里搜索。
2. **变更局部化**：新增功能默认只改 1 个模块 + 1 处注册（或自动发现）。
3. **双发布形态**：
   - **Bundle 单文件**：Greasy Fork / 普通用户（零外链依赖）。
   - **主文件 + @require**：开发调试、或自愿使用模块化安装的用户。
4. **行为兼容**：存储 key（`ldmy_*`）、默认值语义、快捷键、`SETTINGS_REV` 迁移逻辑保持兼容。
5. **插件可演进**：内部模块与外部插件共用同一契约；先不实现管理 UI。
6. **过程可控**：分阶段、每完成一项任务 commit；可随时停在稳定点发布。

## 3. 非目标（本轮明确不做或后置）

| 非目标 | 说明 |
| --- | --- |
| 插件市场 / 完善插件管理面板 | 仅保留协议与加载口子 |
| 引入 React/Vue 等 UI 框架 | 保持 vanilla |
| 为用而用 jQuery / echarts | 现有 DOM 工具足够 |
| 强制接入 `lib/domToolkit` | 无 Shadow DOM 刚需则不耦合 |
| 一次性重写 Excel 视觉 | 先搬迁，后净化（变量化减重复） |
| 保证物理行数 < 4k | Discourse 适配成本是真实的 |
| 拆成多个独立用户脚本 | 设置与心智会分裂 |

## 4. 已拍板技术决策

### 4.1 构建：Rollup

- 入口：`src/main.js`（或 `src/index.js`）+ 独立 UserScript banner。
- 插件预期：
  - 保留/`generate` UserScript 元数据头（可用 `rollup-plugin-userscript-metablock` 或自研 banner）。
  - CSS：`*.css` import → 构建期变为字符串，运行时 `GM_addStyle` / 样式总线注入。
  - 可选：`@require` 调试构建（多 chunk + 生成带 require 的薄入口）。
- 输出：
  - `dist/linuxdo-moyu.user.js` — **正式发布单文件**（推荐默认）。
  - `dist/linuxdo-moyu.dev.user.js` — 可选，指向本地/raw 的多 `@require`（仅开发）。
- 仓库策略：`dist/` 产物是否提交 —— **建议提交正式 bundle**，保证 Greasy Fork/直链安装不依赖 CI；开发以 `src/` 为准。

### 4.2 发布：单文件为主，@require 为辅

```
src/**  --Rollup-->  dist/linuxdo-moyu.user.js   (GF / 用户)
                \->  (可选) require 清单 + 多文件  (调试)
```

- Greasy Fork 继续挂 **一个** `.user.js`。
- 若未来把稳定资源（Excel 图标包）用 `@resource` / `@require` 外置，必须 **URL 带版本** 并在更新说明中写清。

### 4.3 CSS：分阶段拆，随模块归属

- 开发期：真实 `.css` 文件（可高亮、可 format、可 review）。
- 运行期：合并注入；**层叠顺序固定**（见 DIRECTORY / PROTOCOL）。
- 深色模式：先原样搬迁，再在独立任务中用 CSS 变量收敛重复。

### 4.4 插件：协议先行

- 内部模块与插件形状一致。
- 预留 `unsafeWindow.__LINUXDO_MOYU_PLUGINS__`（名称可最终敲定）数组加载。
- 校验：`name` 必填、与内置模块冲突则拒绝、错误隔离（单模块 throw 不拖垮整体）。
- **不做**：插件商店、在线安装、「获取更多插件」按钮（NGA 有，我们后置）。

## 5. 现状架构（基线）

```
(function IIFE) {
  常量 / DEFAULT_* / EXCEL_ASSETS / STORAGE
  工具函数
  class LinuxDoMoyu {
    load/save, applyBodyFlags
    injectBaseStyle()          // ← ~5700 行 CSS
    applyAll / renderPage / initModules / observe
    ensureFab / ensurePanel / ban&kw UI / shortcuts
    start()
  }
  modules: OpenInNewTab, ImageEnhance, BanAndMark, KeywordsBlock,
           HideImagePlaceholder, HideEmojiText, HighlightOP,
           FabController, ExcelMode(~1103行)
  bootstrap: new + addModule* + start
}
```

### 5.1 已有优点（保留）

- 已有 `modules[]` + `init/onApply/render` 生命周期。
- 大量功能靠 `body.ldmy-*` class 驱动 CSS（易拆、易测）。
- 设置修订号 `SETTINGS_REV` 迁移思路正确。
- 小模块（HideEmoji、HighlightOP）已经很薄。

### 5.2 主要债务

1. CSS 单函数巨石。
2. 模块无 `settings`/`style`/`shortcuts` 自描述 → 改开关要改 4 处。
3. `ensurePanel` 半数据驱动，Excel 子表单硬编码。
4. `ExcelMode` 过大且样式在核心里。
5. 无构建，无法多文件开发。

## 6. 目标架构

```
┌──────────────────────────────────────────────┐
│ meta/banner + dist 入口                      │
├──────────────────────────────────────────────┤
│ core/     总线：Script、存储、设置合并、面板、  │
│           快捷键、SPA 观察、样式注入、插件加载  │
├──────────────────────────────────────────────┤
│ shared/   dom、notify、dialog、color、page    │
├──────────────────────────────────────────────┤
│ modules/* 自描述功能（含 excel 子目录）        │
├──────────────────────────────────────────────┤
│ styles/*  跨模块基础样式；模块也可 co-locate  │
├──────────────────────────────────────────────┤
│ assets/   Excel 主题 base64、赞赏图等          │
└──────────────────────────────────────────────┘
```

核心类职责收敛为：

- 注册/调度模块与插件
- 合并 settings、读写 storage
- 注入样式（按约定顺序）
- 页面观察与 `applyAll`/`renderPage`
- 宿主 UI 壳（面板框架、FAB 容器），**具体开关由模块注册表生成**

## 7. 阶段划分

> 每阶段含多个 `tasks.csv` 任务；**每个 task 完成后单独 commit**。  
> Commit message 建议：`refactor(moyu): Txxx <短描述>`。

### Phase 0 — 基线与工程脚手架

- 冻结回归清单（`REGRESSION.md`）。
- 初始化 `linuxdo-moyu` 包内 Rollup、脚本命令、目录骨架。
- **先把现有单文件原样作为 rollup 输入或 copy 出口**，确保「构建产物可安装、行为一致」再搬迁。
- 约定：`src` 为源，`dist/linuxdo-moyu.user.js` 为发布物；README 安装链指向 dist 或构建说明。

**出口标准**：`npm run build` 产出可安装脚本，目测与 v1.1.35 行为一致。

**v1.2.0 记录**：已达成（发布物为模块化源码构建的 bundle；版本号 1.2.0）。

### Phase 1 — 模块协议与核心总线

- 实现 `defineModule` / Module 契约（见 MODULE_PROTOCOL.md）。
- `addModule`：注册 settings、style、shortcuts、panelExtra。
- 设置面板改为注册表驱动；保留 Excel 复杂区块为 `panelSection` 扩展点。
- 快捷键总线：模块声明 → 核心绑定。
- 插件加载口子（读全局数组，`type: 'plugin'`），默认无插件。
- 将最简单模块迁到新协议作样板（HideEmoji、HighlightOP、OpenInNewTab、FabController）。

**出口标准**：小模块用新协议；面板/快捷键不再写死这些项；无插件时行为不变。

### Phase 2 — 样式基础设施

- CSS 从 `injectBaseStyle` 按分区拆文件。
- 建立注入顺序与 `PREFIX` 约定。
- 先搬 **base + feature（非 Excel）**，验证面板/FAB/隐藏类。
- 再搬 Excel 相关 CSS（可多 task）。
- 暂不做大规模变量化。

**出口标准**：运行时无巨型手写 template；样式均来自 `import`/`style` 字段；视觉回归通过。

### Phase 3 — 中等功能模块迁移

- BanAndMark、KeywordsBlock、ImageEnhance、HideImagePlaceholder 等。
- 黑名单/关键字管理面板归属对应模块（或 `panelExtra`）。
- 模块 CSS co-locate 或 `modules/<name>/style.css`。

**出口标准**：核心类不再包含这些功能的业务 DOM 逻辑。

### Phase 4 — ExcelMode 拆分

- 目录：`modules/excel-mode/`（chrome、grid、horizon、themes、title-guard…）。
- 对外仍 `addModule(ExcelMode)` 单一门面。
- 资源 `assets/excel-themes` 分离。
- CSS 全部归 Excel 模块侧。

**出口标准**：核心不引用 Excel DOM 细节；Excel 开关/主题/深色/搜索/Horizon 回归通过。

### Phase 5 — 净化与可选增强

- CSS 变量收敛深色重复（独立 commits，易回滚）。
- 删除死代码、统一命名、文档更新。
- （可选）`@resource` 外置超大资源。
- （可选）极简插件示例 + 开发者文档。
- （可选）插件管理 UI —— **默认不排期**。

**出口标准**：主路径无回归；README/开发说明更新；可发正式版。

## 8. Commit 与分支策略

- 分支建议：`refactor/linuxdo-moyu-modular`（名可调整）。
- **一 task 一 commit**；禁止「周末一大甩」。
- 允许 fixup commit：`refactor(moyu): fix T012 regression on search page`。
- 每完成一个 Phase，打 tag 或在 PLAN 中勾选，并可合并/发布中间版。
- 不在重构期顺手加功能（feature 另开 PR）。

## 9. 测试与回归

- 无障碍自动化环境时，以 `REGRESSION.md` 人工清单为准。
- 关键矩阵（最小集）：

| 页面 | 主题皮肤 | 站点主题 | 亮暗 |
| --- | --- | --- | --- |
| 列表 | 腾讯 / Office | Default 或 Moyu | 亮/暗 |
| 帖内 | 腾讯 | Default | 亮/暗 |
| 搜索 | 腾讯 | Default | 亮 |
| 列表 | 腾讯 | Horizon | 亮 |

- 每 task 至少跑「与本 task 相关」子集；Phase 出口跑全量最小集。
- 关注：设置读写、快捷键、Excel 开关后 DOM 残留（teardown）。

## 10. 风险与缓解

| 风险 | 缓解 |
| --- | --- |
| CSS 拆分后层叠顺序变化 | 固定 order 表；对比 computed 关键 |
| Rollup 包装改变 GM 沙箱/元数据 | banner 单测；用 TM 实际安装 dist |
| 存储结构误迁移 | 禁止改 key；REV 逻辑单测或对照旧脚本 |
| ExcelMode 一次拆太猛 | 门面下内部分文件，对外 API 不变 |
| @require 缓存导致「改了没生效」 | 发布主路径用 bundle；require URL 带 version |
| 范围膨胀（插件 UI、设计重做） | 非目标表；PR 拒绝顺手需求 |
| 长时间分支难合并 | Phase 可合并；保持小 commit |

## 11. 成功度量

- 核心总线文件（不含 CSS）可读性：单文件 ideally < ~400～600 行量级。
- 新增「普通开关类功能」：平均改动文件数 ≤ 2。
- `injectBaseStyle` 巨型字符串：**消失**。
- 发布物：GF 一键安装仍为单文件。
- 协议文档与示例插件（可后置）齐全。

## 12. 时间盒（粗估，人天）

| Phase | 粗估 | 说明 |
| --- | ---: | --- |
| 0 | 0.5～1 | 脚手架 + 恒等构建 |
| 1 | 1.5～2.5 | 协议 + 面板/快捷键总线 + 小模块 |
| 2 | 2～4 | CSS 全量搬迁（多项 commit） |
| 3 | 1.5～2.5 | 中等模块 |
| 4 | 2～3.5 | Excel 拆分 |
| 5 | 1～2 | 净化/文档/可选 |

总计约 **9～15 人天**（视回归严谨程度浮动）。不作为承诺工期，只作拆分参考。

## 13. 文档维护

- 任务状态以 `tasks.csv` 的 `status` 列为准（`pending` / `in_progress` / `done` / `partial` / `cancelled`）。
- `partial`：主干交付但协议/文档宣称的完整形态未齐（见 notes）。
- 阶段完成时更新本文件 §7 出口勾选（可用 `- [x]`）。
- 若决策变更（例如放弃 @require 调试构建），先改 PLAN 再改任务。
