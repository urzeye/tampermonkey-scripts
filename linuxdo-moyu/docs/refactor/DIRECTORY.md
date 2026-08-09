# 目标目录与 Rollup 构建

## 0. 当前 as-built（v1.2.0）

> 下列为**仓库实际结构**。下文 §1「目标树」保留规划对照；未单独成文件的能力多半合入 `core/script.js` 或 `shared/utils.js`。

```text
linuxdo-moyu/
├── README.md
├── package.json                 # build / watch / sync-root
├── package-lock.json
├── rollup.config.mjs            # metablock banner + css-as-string + sync root
├── metablock.json
├── scripts/sync-dist.js
├── linuxdo-moyu.user.js         # 与 dist 同步的发布副本（build 时写入）
├── dist/
│   └── linuxdo-moyu.user.js     # 正式单文件 bundle
├── src/
│   ├── main.js
│   ├── core/
│   │   ├── script.js            # 总线 + 面板 + SPA + 快捷键 switch + FAB…
│   │   ├── settings-registry.js
│   │   ├── style-loader.js
│   │   ├── shortcuts.js         # 收集 module.shortcuts（模块侧尚未大量使用）
│   │   └── plugin-loader.js
│   ├── shared/
│   │   ├── constants.js
│   │   ├── dom.js               # qs / qsa / debounce / throttle
│   │   └── utils.js             # storage、页面判断、notify、dialog、色板等
│   ├── modules/
│   │   ├── index.js
│   │   ├── open-in-new-tab.js
│   │   ├── image-enhance.js
│   │   ├── hide-image-placeholder.js
│   │   ├── ban-and-mark.js
│   │   ├── keywords-block.js
│   │   ├── hide-emoji-text.js
│   │   ├── highlight-op.js
│   │   ├── fab-controller.js
│   │   └── excel-mode/
│   │       ├── index.js
│   │       ├── chrome.js
│   │       ├── themes.js
│   │       ├── grid-sync.js
│   │       ├── horizon.js
│   │       ├── lifecycle.js     # 含 title-guard
│   │       └── styles/*.css
│   ├── styles/
│   │   ├── base.css
│   │   └── features.css
│   └── assets/
│       ├── excel-themes.js
│       └── support-wechat.js
└── docs/
    ├── README.md
    ├── preview-*.png
    └── refactor/
```

**有意未做 / 规划有但未建文件**：`dist/linuxdo-moyu.dev.user.js`（@require 调试）、`core/panel.js`、`core/storage.js`、`core/spa-observer.js`、`excel-mode/panel-section.js`、`demo.js` 等——见 [README 落地情况](./README.md)。

---


## 1. 目标树（规划对照；部分文件未单独落地）

```text
linuxdo-moyu/
├── README.md                          # 用户向说明（安装指向 dist）
├── demo.js                            # NGA 参考（只读，不进 bundle）
├── linuxdo-moyu.user.js               # 【过渡】现行单文件；迁移完成后可改为
│                                      # 指向 dist 的说明或删除（见 §5）
├── package.json                       # name: linuxdo-moyu，scripts: build/dev
├── rollup.config.mjs
├── metablock.json                     # UserScript 头字段（或 .meta.js）
├── dist/
│   ├── linuxdo-moyu.user.js           # 正式单文件 bundle（GF / 默认安装）
│   └── linuxdo-moyu.dev.user.js       # 可选：多 @require 薄入口（仅开发）
├── src/
│   ├── main.js                        # 入口：组装 core + modules + start
│   ├── meta.js                        # 若需运行时 SCRIPT_VERSION 等
│   ├── core/
│   │   ├── script.js                  # ScriptHost / LinuxDoMoyu 总线
│   │   ├── storage.js                 # GM_get/set、SETTINGS_REV
│   │   ├── settings-registry.js       # 从模块收集 defaults / schema
│   │   ├── style-loader.js            # 按 order 注入 CSS 字符串
│   │   ├── panel.js                   # 设置面板框架 + registry 渲染
│   │   ├── shortcuts.js               # 快捷键总线
│   │   ├── spa-observer.js            # MutationObserver + URL
│   │   ├── plugin-loader.js           # __LINUXDO_MOYU_PLUGINS__ 口子
│   │   └── fab-shell.js               # FAB 容器（具体显隐可仍归模块）
│   ├── shared/
│   │   ├── dom.js                     # $ $$ debounce throttle
│   │   ├── page.js                    # isTopicListPage / isTopicPage / isSearchPage
│   │   ├── notify.js
│   │   ├── dialog.js                  # promptDialog 等
│   │   ├── color.js                   # mark 色 / contrast
│   │   └── constants.js               # PREFIX, STORAGE keys, PROJECT_URL
│   ├── modules/
│   │   ├── index.js                   # 导出全部 builtin，供 main 注册
│   │   ├── open-in-new-tab.js
│   │   ├── image-enhance.js
│   │   ├── image-enhance.css          # 可选 co-locate
│   │   ├── ban-and-mark.js
│   │   ├── ban-and-mark.css
│   │   ├── keywords-block.js
│   │   ├── hide-image-placeholder.js
│   │   ├── hide-emoji-text.js
│   │   ├── highlight-op.js
│   │   ├── fab-controller.js
│   │   └── excel-mode/
│   │       ├── index.js               # ExcelMode 门面（MoyuModule）
│   │       ├── chrome.js              # 顶栏/底栏/公式栏 DOM
│   │       ├── themes.js              # tencent / office 构建
│   │       ├── grid-sync.js           # 行号、经典列表 meta
│   │       ├── horizon.js             # Horizon 列同步
│   │       ├── title-guard.js
│   │       ├── panel-section.js       # 复杂设置子表单
│   │       └── styles/
│   │           ├── chrome.css
│   │           ├── theme-tencent.css
│   │           ├── theme-office.css
│   │           ├── grid-list-topic.css
│   │           ├── grid-search.css
│   │           ├── nested.css
│   │           ├── horizon.css
│   │           ├── sidebar.css
│   │           ├── titlebar.css
│   │           └── dark.css
│   ├── styles/
│   │   ├── base.css                   # 面板、toast、通用
│   │   └── features.css               # 未 co-locate 的功能样式（过渡期可有）
│   └── assets/
│       ├── excel-themes.js            # EXCEL_ASSETS base64 映射
│       └── support-wechat.js          # 赞赏图 data URL（可选）
└── docs/
    ├── README.md
    ├── preview-*.png
    └── refactor/                      # 本计划目录
        ├── README.md
        ├── PLAN.md
        ├── MODULE_PROTOCOL.md
        ├── DIRECTORY.md
        ├── REGRESSION.md
        └── tasks.csv
```

> 文件名在实现时可微调，但 **分层（core / shared / modules / styles / assets）应保持**。

## 2. 现行单文件 → 目标映射

| 现行位置（约） | 目标 |
| --- | --- |
| 元数据头 L1–20 | `metablock.json` → Rollup banner |
| 常量 / DEFAULT_* / STORAGE | `shared/constants.js` + 各模块 `settings` |
| EXCEL_ASSETS / 赞赏图 | `assets/*` |
| 工具 L150–367 | `shared/*` |
| `class LinuxDoMoyu` 总线方法 | `core/script.js` 等 |
| `injectBaseStyle` CSS L598–6296 | `styles/*` + `modules/**/styles` |
| 面板 / FAB / 快捷键 | `core/panel.js` 等 |
| 功能模块 L7309+ | `modules/*` |
| 入口 addModule + start | `src/main.js` |

### 2.1 CSS 分区 → 文件（与现行注释对齐）

| 现行注释分区 | 约行 | 目标文件 |
| --- | ---: | --- |
| base | ~650 | `styles/base.css` |
| feature styles | ~668 | `styles/features.css` 或拆到各 feature 模块 |
| Excel chrome shell | ~131 | `excel-mode/styles/chrome.css` |
| 腾讯文档主题 | ~181 | `theme-tencent.css` |
| Microsoft Excel 主题 | ~98 | `theme-office.css` |
| 页面内容网格化 | ~1038 | `grid-list-topic.css` |
| 全页搜索表格化 | ~860 | `grid-search.css` |
| 嵌套/引用展开 | ~366 | `nested.css` |
| Horizon 真表格 | ~419 | `horizon.css` |
| 侧栏单元格 | ~55 | `sidebar.css` |
| 标题栏右侧 | ~28 | `titlebar.css` |
| Excel 深色 | ~1204 | `dark.css` |

## 3. Rollup 方案

### 3.1 依赖（建议）

```json
{
  "name": "linuxdo-moyu",
  "private": true,
  "scripts": {
    "build": "rollup -c",
    "build:dev": "rollup -c --environment DEV_REQUIRE:true",
    "watch": "rollup -c -w"
  },
  "devDependencies": {
    "rollup": "^4",
    "rollup-plugin-string": "^3",
    "@rollup/plugin-node-resolve": "^15"
  }
}
```

> 也可用自定义 plugin 读 `.css` 为 export default 字符串，避免额外依赖膨胀。  
> UserScript 头：自研 `banner` 函数读 `metablock.json` 即可，不必强上冷门插件。

### 3.2 构建行为

**生产 `dist/linuxdo-moyu.user.js`**

1. 读 `metablock.json` 生成 `// ==UserScript==` 块（含 `@grant`、`@match`、`@version`）。
2. 打包 `src/main.js` 为 IIFE（`format: 'iife'`），避免污染页。
3. `.css` import → JS 字符串模块。
4. 不把 `demo.js`、docs 打进包。
5. `SCRIPT_VERSION` 与 metablock `version` **单一来源**（build 时注入或常量文件生成）。

**开发 `dist/linuxdo-moyu.dev.user.js`（可选）**

- 薄入口：仅 metablock + 一串 `@require file://...` 或 raw GitHub（本地调试用）。
- 或 watch 时只打 bundle 但 sourcemap 开启。
- **不作为 GF 默认安装路径。**

### 3.3 元数据头注意

| 字段 | 说明 |
| --- | --- |
| `@grant` | 与现网一致；若用 `GM_getResourceText` 再追加 |
| `@run-at` | 保持 `document-idle` |
| `@match` | linux.do / idcflare.com |
| 无 `@require`（生产 bundle） | 单文件零外链 |
| 可选 `@resource` | Phase 5 外置资源时再加 |

### 3.4 CSS 在代码中的用法

```js
// modules/highlight-op.js
import style from './highlight-op.css';

export const HighlightOP = {
  name: 'HighlightOP',
  style,
  styleOrder: 100,
  // ...
};
```

```js
// core/style-loader.js
export function collectStyles(modules, baseStyles) {
  const chunks = [...baseStyles];
  for (const m of modules) {
    const raw = m.style;
    if (!raw) continue;
    const list = Array.isArray(raw) ? raw : [raw];
    chunks.push({ order: m.styleOrder ?? 100, name: m.name, css: list.join('\n') });
  }
  chunks.sort((a, b) => a.order - b.order);
  return chunks.map((c) => `/* ==== ${c.name || 'base'} ==== */\n${c.css}`).join('\n');
}
```

## 4. 双发布形态怎么用

| 场景 | 用什么 |
| --- | --- |
| Greasy Fork / 普通用户 | `dist/linuxdo-moyu.user.js` 单文件 |
| 本地开发 | `npm run watch` → 在 TM 里安装 dist 路径或复制 |
| 验证模块边界 | 可选 dev + require（非必须） |
| CI | `npm run build` + 检查 dist 已更新（若选择提交 dist） |

**推荐仓库策略**

- **提交 `dist/linuxdo-moyu.user.js`**，README / GF 指向该文件或 raw 链接。
- 每个功能 commit 若改 `src`，同一 commit 或紧随的 `chore: rebuild dist` 更新产物（也可 Phase 末统一 rebuild——但易忘，更推荐 build 进提交或 pre-commit）。

过渡期：

1. Phase 0：`linuxdo-moyu.user.js` 仍可为「手写源」；build 先 copy/wrapper。
2. 源迁入 `src/` 后：根目录 `linuxdo-moyu.user.js` 改为 **re-export 说明** 或 **仅保留跳转注释 + 从 dist 同步**，避免双源。
3. 最终只保留 `src` + `dist`，根上 user.js 与 dist 同步（脚本 `node scripts/sync-dist.js`）。

## 5. 迁移期双源防范

| 规则 | |
| --- | --- |
| 唯一编辑源 | 进入 Phase 1 后只改 `src/` |
| 禁止 | 直接改 dist 里的业务逻辑 |
| 检查 | PR / 本地：`npm run build` 后 diff dist 应只来自 src |

## 6. 与仓库 `lib/` 的关系

- `lib/domToolkit`、`lib/backgroundKeepAlive`：**不默认 @require**。
- 若未来共用 debounce/DOM，优先 **复制最小子集到 `shared/`** 或再抽真正通用包，避免 linuxdo-moyu 绑定过大 API。

## 7. Phase 0 最小可建目录

第一期 commit 只需：

```text
linuxdo-moyu/
  package.json
  rollup.config.mjs
  metablock.json
  src/main.js          # 可暂时 re-export 旧逻辑或空壳 + 读入旧文件
  dist/linuxdo-moyu.user.js
  docs/refactor/*      # 已有
```

旧 `linuxdo-moyu.user.js` 可先作为 Rollup 的 `input` 恒等输出，再逐步切割——见 `tasks.csv` T001–T00x。
