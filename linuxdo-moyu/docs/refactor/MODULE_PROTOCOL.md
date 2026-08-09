# 模块协议与插件口子

> 内部模块与外部插件共用同一契约。  
> 第一期只落地**内部模块化**；插件加载为预留口子，不做管理 UI。

## 1. 设计原则

1. **自描述**：开关、默认值、样式、快捷键、面板扩展由模块声明，核心只负责装配。
2. **生命周期清晰**：`preProc → register → init → postProc → apply/render → teardown`。
3. **错误隔离**：单模块异常 `console.error` 后继续，不拖垮整脚本。
4. **幂等渲染**：`render` 可被 MutationObserver 多次触发；必须可重复执行或打标跳过。
5. **存储兼容**：`key` 与现网 `ldmy_*` / `normal.*` / `advanced.*` 对齐，禁止无故改名。
6. **插件 = 运行时模块**：同一 `addModule`，额外标记 `type: 'plugin'` 与来源元数据。

## 2. Module 对象契约

```ts
/** 配置项：写入 script.normal 或 script.advanced，并驱动设置面板 */
interface ModuleSetting {
  /** 存储桶：normal | advanced；（预留）plugin */
  type?: 'normal' | 'advanced' | 'plugin';
  /** 存储字段名，需稳定 */
  key: string;
  /** 默认值；boolean / number / string 等 */
  default: unknown;
  /** 面板展示名 */
  label: string;
  /** 面板分组：display | enhance | advanced | excel | hidden */
  group?: string;
  /** 简短说明 / title tip */
  tip?: string;
  /** 控件类型；默认按 typeof default 推断 */
  control?: 'checkbox' | 'select' | 'text' | 'number' | 'slider' | 'custom';
  /** select / 枚举 */
  options?: Array<{ value: string | boolean | number; label: string }>;
  /** slider */
  min?: number;
  max?: number;
  step?: number;
  /** 关联快捷键 action id（与 shortcuts 或全局 map 对应） */
  shortcut?: string;
  /** 是否在主面板隐藏（仅程序/子面板使用） */
  hidden?: boolean;
  /** 排序权重，小在前 */
  order?: number;
}

interface ModuleShortcut {
  /** 与 DEFAULT_SHORTCUTS / 用户自定义映射的 action 名 */
  action: string;
  /** 默认键位字符，如 'Q'；最终以用户配置为准 */
  defaultKey?: string;
  /** 是否受 dynamicEnable 影响（关闭项仍可热键切换） */
  dynamic?: boolean;
  handler: (script: ScriptHost, ev: KeyboardEvent) => void;
}

interface MoyuModule {
  /** 唯一 ID，PascalCase，全局唯一 */
  name: string;
  /** 中文标题（日志 / 未来插件列表） */
  title?: string;
  /** 可选版本，插件建议必填 */
  version?: string;
  /** 'builtin' | 'plugin'，默认 builtin */
  type?: 'builtin' | 'plugin';
  /** 插件元信息 */
  meta?: {
    author?: string;
    description?: string;
    homepage?: string;
    updateURL?: string;
  };

  /** 单设置或设置数组 */
  setting?: ModuleSetting;
  settings?: ModuleSetting[];

  /**
   * 静态 CSS 字符串，或构建期 import 的 css 文本。
   * 多段时按数组顺序拼接。
   */
  style?: string | string[];

  /**
   * 依赖当前设置的动态 CSS（如颜色值）。
   * 在 init 后、首次注入前调用；设置变更后可由核心决定是否重算。
   */
  asyncStyle?: (script: ScriptHost) => string;

  /**
   * 样式层优先级提示（核心按 order 排序后注入）。
   * 建议：base=0, feature=100, excel=200, excel-dark=300, plugin=400
   */
  styleOrder?: number;

  /** 模块装入 addModule 时立即执行（可改 script 结构） */
  preProc?: (script: ScriptHost) => void;

  /** 配置加载完成后、首次 apply 前 */
  init?: (script: ScriptHost) => void;

  /** 所有模块 init 之后 */
  postProc?: (script: ScriptHost) => void;

  /** 设置变更 / URL 变化后的全量应用（改 body class、重建 chrome 等） */
  onApply?: (script: ScriptHost) => void;

  /**
   * DOM 增量渲染。可高频调用，必须幂等。
   * ctx 由核心填充，模块勿依赖未文档化字段。
   */
  render?: (script: ScriptHost, ctx?: RenderContext) => void;

  /** 关闭功能或卸载时清理 DOM / 监听器 / 标题等 */
  teardown?: (script: ScriptHost) => void;

  /** 快捷键 */
  shortcuts?: ModuleShortcut[];

  /**
   * 主设置面板中，某 setting 行的附加控件
   * （如「名单管理」「关键字」按钮）
   */
  panelExtra?: (
    script: ScriptHost,
    settingKey: string
  ) => HTMLElement | string | null;

  /**
   * 自定义整块面板分区（Excel 子选项等复杂 UI）
   * 在对应 group 或指定锚点渲染。
   */
  panelSection?: (script: ScriptHost) => PanelSection | null;
}

interface RenderContext {
  /** list | topic | search | other */
  page: 'list' | 'topic' | 'search' | 'other';
  /** 是否 SPA 路由刚变化后的首次 */
  navigated?: boolean;
  /** 触发来源 */
  reason?: 'init' | 'mutation' | 'url' | 'settings' | 'manual';
}

interface PanelSection {
  id: string;
  title?: string;
  /** 插入位置：after:excelMode 等锚点 */
  anchor?: string;
  render: () => HTMLElement | string;
}

/** 核心暴露给模块的只读/有限写入宿主 */
interface ScriptHost {
  normal: Record<string, unknown>;
  advanced: Record<string, unknown>;
  banList: unknown[];
  markList: unknown[];
  keywords: unknown[];
  shortcuts: Record<string, string>;

  getModule(name: string): MoyuModule | null;
  addModule(mod: MoyuModule): void;

  saveSettings(): void;
  saveLists(): void;
  applyAll(): void;
  renderPage(): void;
  notify(msg: string, opts?: unknown): void;

  /** 存储与工具可挂在 host 或 shared import */
  // ...
}
```

> 实现可用纯 JS + JSDoc，不必上 TypeScript；上文为规格说明。

## 3. 与现行代码的映射

| 现行 | 新协议 |
| --- | --- |
| `m.init(script)` | `init` |
| `m.onApply(script)` | `onApply` |
| `m.render(script)` | `render(script, ctx)` |
| `DEFAULT_NORMAL/ADVANCED` 手工维护 | `settings[].default` 汇总 |
| `ensurePanel` 硬编码项 | settings 注册表 + `panelSection` |
| `DEFAULT_SHORTCUTS` + `triggerShortcut` switch | `shortcuts[]` 总线 |
| `injectBaseStyle` 巨石 | 各模块 `style` + `styles/base.css` |
| 无 | `teardown` / `preProc` / `postProc` |
| 无 | 插件全局数组加载 |

迁移期允许**双轨**：旧模块仅有 `init/onApply/render` 仍可 `addModule`；新字段逐步补齐。核心对缺失字段 no-op。

## 4. 核心装配流程

```
bootstrap
  ├─ create ScriptHost
  ├─ register builtin modules (import 侧显式 addModule 或 modules/index 汇总)
  ├─ loadPluginsFromGlobal()        // 口子：只加载，不管理
  ├─ for m: preProc(m)
  ├─ collect settings → merge storage → SETTINGS_REV migrate
  ├─ collect styles → sort by styleOrder → inject
  ├─ for m: init(m)
  ├─ for m: postProc(m)
  ├─ bindShortcuts(all)
  ├─ ensureShellUI()                // 面板框架 / FAB 容器
  ├─ applyAll()                     // onApply + render
  └─ observe()                      // mutation + spa
```

### 4.1 设置合并规则

1. 所有 builtin + plugin 的 `settings` 注册到 `settingRegistry`。
2. 同 `type+key` 冲突：builtin 优先；后注册 plugin 同名 key **拒绝并告警**。
3. `load`：`{ ...defaultsFromRegistry, ...saved }`。
4. `SETTINGS_REV` 迁移逻辑保留在 core/storage，不散落模块。

### 4.2 样式注入顺序

| order | 来源 | 说明 |
| ---: | --- | --- |
| 0 | `styles/base.css` | 面板、toast、FAB 壳 |
| 100 | feature 模块 style | 隐藏、黑名单、图片等 |
| 200 | excel 模块 style（非 dark） | 网格、chrome、主题 |
| 300 | excel dark | 须在 light excel 之后 |
| 400 | plugin styles | 外部最后，便于覆盖 |

同一 order 内按 `addModule` 顺序。  
**禁止**模块在 `init` 里自行 `GM_addStyle` 打乱顺序（除非文档约定的 escape hatch：`script.injectStyle(id, css)`）。

### 4.3 渲染防重入建议

- 列表行 / 楼层节点：`dataset.ldmyRender = '1'` 或模块私有标记。
- 关闭功能时 `teardown` 或 `render` 开头清理标记与 DOM。
- 参考 NGA：`hld-forms-render=ok`；我们统一前缀 `ldmy`。

## 5. 面板注册

### 5.1 分组

| group | 面板区块 |
| --- | --- |
| `display` | 显示优化（原 normalLeft 大部分） |
| `enhance` | 功能增强（原 normalRight） |
| `excel` | Excel 相关（可嵌在 excelMode 下） |
| `advanced` | 高级设置 |
| `hidden` | 不展示 |

### 5.2 控件推断

| default 类型 | 默认 control |
| --- | --- |
| boolean | checkbox |
| number | number 或 slider（若有 min/max） |
| string + options | select |
| string | text |

### 5.3 panelSection 示例（Excel）

Excel 子选项（皮肤、标题、行号、导航…）不强制拆成十个 setting 行，可由 `ExcelMode.panelSection` 渲染整块，但**每个可持久化字段仍应出现在 `settings`**，以便导入导出与无 UI 读写一致。

## 6. 快捷键总线

```
keydown
  → 忽略 isTypingTarget
  → 映射 key → action（用户 shortcuts 配置）
  → 查找 action → module.handler
  → 若 setting 为 false 且未 dynamicEnable，则 canToggle 逻辑保持现状
```

模块不再依赖核心 `switch (action)`。核心仅保留「动态启用 / 冲突键」策略。

## 7. 插件口子（预留，第一期可实现加载器）

### 7.1 全局注册表

```js
// 第三方脚本 @run-at document-start 或与主脚本同页：
unsafeWindow.__LINUXDO_MOYU_PLUGINS__ = unsafeWindow.__LINUXDO_MOYU_PLUGINS__ || [];
unsafeWindow.__LINUXDO_MOYU_PLUGINS__.push({
  name: 'DemoPlugin',
  title: '示例插件',
  version: '0.1.0',
  type: 'plugin',
  meta: { author: 'someone' },
  settings: [/* ... */],
  style: '/* ... */',
  init(script) { /* ... */ },
  render(script, ctx) { /* ... */ },
});
```

命名最终实现时可改为 `linuxdoMoyuPlugins`；**一经发布视为公共 API，需changelog**。

### 7.2 加载规则

1. 主脚本 `init` 前读取数组快照。
2. 校验：`name` 为非空字符串；不得与已注册 builtin 重名。
3. 唯一键建议：`name@version@author` 或 `name@author`（去重策略写进实现注释）。
4. `addModule` 时 `type='plugin'`；plugin 的 settings 写入独立桶 **或** `advanced` 下前缀 `plugin:Name:key`（实现时二选一，推荐独立 `script.pluginSettings[name]` 以免污染主配置导出）。
5. 插件异常：标记 error，跳过 init，不影响宿主。

### 7.3 明确不做（本轮）

- 插件管理面板、启用开关 UI、在线列表、「获取更多」。
- 插件签名校验 / 权限系统（GM 权限仍由用户脚本头决定）。
- 热插拔卸载（可只提供 `teardown` 约定，UI 后置）。

### 7.4 与 NGA 对齐度

| NGA | 我们 |
| --- | --- |
| `unsafeWindow.ngaScriptPlugins` | `__LINUXDO_MOYU_PLUGINS__`（待定） |
| PluginSupport 大面板 | 仅 loader + 日志 |
| setting 自动进主配置 | 建议插件独立命名空间 |
| jQuery 插件假设 | 不保证 `$`；只保证 ScriptHost API |

## 8. 样板：最小内置模块

```js
/** @type {MoyuModule} */
export const HighlightOP = {
  name: 'HighlightOP',
  title: '高亮楼主',
  settings: [
    {
      type: 'normal',
      key: 'highlightOP',
      default: true,
      label: '高亮楼主',
      group: 'enhance',
    },
    {
      type: 'advanced',
      key: 'authorMarkColor',
      default: '#e74c3c',
      label: '楼主高亮色',
      group: 'advanced',
      control: 'text',
    },
  ],
  style: `
    body.ldmy-highlight-op .topic-owner /* ... */
  `,
  styleOrder: 100,
  onApply(script) {
    document.body.classList.toggle('ldmy-highlight-op', !!script.normal.highlightOP);
    // 颜色变量可写在 asyncStyle 或 onApply
  },
  // 若纯 CSS 可驱动，render 可省略
};
```

## 9. 样板：带 panelExtra

```js
export const BanAndMark = {
  name: 'BanAndMark',
  settings: [
    {
      type: 'normal',
      key: 'banAndMark',
      default: true,
      label: '黑名单 / 备注',
      group: 'enhance',
    },
    // banMode 等 advanced...
  ],
  panelExtra(script, key) {
    if (key !== 'banAndMark') return null;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = '名单管理';
    btn.addEventListener('click', () => openBanPanel(script));
    return btn;
  },
  init(script) { /* 事件委托 */ },
  render(script) { /* 打标/隐藏 */ },
  teardown(script) { /* clearResiduals */ },
};
```

## 10. ExcelMode 门面

对外仍是一个 `MoyuModule`：

```js
export const ExcelMode = {
  name: 'ExcelMode',
  settings: [ /* excelMode, excelTheme, excelTitle, ... */ ],
  style: [chromeCss, gridCss, searchCss, horizonCss, darkCss],
  styleOrder: 200,
  panelSection(script) { /* 复杂子表单，读写仍走 settings key */ },
  onApply(script) { /* ensureRoot / teardown */ },
  render(script, ctx) { /* 行号、公式栏、Horizon 列同步 */ },
  teardown(script) { /* 恢复 title/favicon/DOM */ },
  shortcuts: [
    { action: 'toggleExcel', defaultKey: 'X', handler: ... },
    { action: 'toggleNav', defaultKey: 'H', handler: ... },
  ],
};
```

内部文件可拆 `chrome.js` / `grid-sync.js` / `themes.js`，由门面 re-export 组装，**核心只认识 ExcelMode**。

## 11. 版本与兼容承诺

| 项 | 承诺 |
| --- | --- |
| 存储 key `ldmy_settings` 等 | 不改名 |
| normal/advanced 字段名 | 不改；新增可以 |
| 模块 `name` | 内置名稳定，作为 getModule 键 |
| 插件全局数组名 | 首次发布后 semver 文档化；改名需主版本或双读 |
| RenderContext.page | 可扩展，不删已有枚举 |

## 12. 实现检查清单（Phase 1 出口）

> 对照 v1.2.0 实现（详见 [README 落地情况](./README.md)）。

- [x] `addModule` 收集 settings/style（shortcuts 收集器有，模块侧几乎未声明）
- [x] 旧三方法模块仍可用（`init` / `onApply` / `render`）
- [ ] 面板由 registry 生成至少 4 个小模块的开关 ← **未完成**：面板仍硬编码
- [ ] 快捷键总线替换对应 switch 分支 ← **部分**：bus 已接线，主路径仍是 core `switch`
- [x] `loadPluginsFromGlobal` 存在；空数组时无副作用
- [x] 单模块 throw 有日志且脚本继续

**后续（非 Phase1 阻塞，协议已预留）**：`panelExtra` / `panelSection` 接线、模块 `shortcuts` 声明、插件 settings 合并进运行时与面板。
