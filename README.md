# 插件雷达 / Plugin radar

跨会话的插件雷达页：在左侧边栏提供一个常驻入口，打开后在主区域集中记录和管理 DSH 插件与可转化候选（MCP 服务、Claude Code/Codex 扩展、通用 npm 工具等）。

A cross-session plugin radar page: a persistent left-sidebar entry opens a standalone main-area page that records and manages DSH plugins and convertible candidates (MCP servers, Claude Code/Codex extensions, general npm tools, and similar).

## 功能 / What it does

每条记录包含 / Each entry keeps:

- 名称 / name
- 来源链接 / source link
- 类型 / type（DSH 插件、MCP 服务、Claude Code 扩展、Codex 扩展、npm 工具、其他）
- 匹配的需求 / the matched need
- 多版本对比备注 / version comparison notes
- 状态 / status：候选 candidate · 已安装 installed · 已锻造 forged · 保留 retained · 删除 deleted

页面能力 / The page offers:

- 关键词搜索（匹配名称、需求、类型、备注与链接）/ keyword search across name, need, type, notes, and link
- 状态统计条，点击即按该状态筛选 / status stat pills that double as filters
- 类型筛选 / type filter chips
- 排序：最近/最早更新、名称 A→Z / Z→A、按状态分组 / sorting by recency, name, or status group
- 点击卡片标题展开版本备注、创建时间与记录 ID / expandable per-card details
- 直接修改状态；处于"删除"状态的记录可永久移除 / change status in place; permanently remove records marked deleted
- 跟随宿主主题与语言（中文/英文）/ follows the host theme and locale
- 市场视图：订阅格式 1 插件索引（GitHub raw / jsDelivr 链接均可），浏览与搜索索引中的插件，一键复制安装规格或记入台账 / a Market tab that browses subscribed format-1 plugin indexes, copies install specs, and tracks entries into the ledger

## 数据如何更新 / How data is updated

两条途径写同一个存储 / Two paths write the same store:

1. **对话**：智能体检索到插件候选、安装或锻造完成后，调用本插件注册的 `plugin_radar` 工具（`action: "list" | "upsert" | "remove" | "addSource" | "removeSource"`）写入或更新记录。/ The agent calls the `plugin_radar` tool after searching for, installing, or forging a candidate.
2. **页面**：直接在卡片上修改状态或移除记录，经由本插件的 POST 数据路由写回（仅限已登录的本机页面访问）。/ The page changes status and removes records through the plugin's authenticated POST route.

雷达页在打开、窗口重新聚焦或点击"刷新"时读取最新数据。/ The page reloads data when opened, when the window regains focus, or via its Refresh button.

存储位置 / Storage: `<$DSH_HOME 或 ~/.dsh>/data/dsh-radar-forge/radar.json`（临时文件+改名的原子写入；损坏的文件会被改名保留，不会被静默覆盖 / atomic temp-file-then-rename writes; a corrupt file is renamed and kept, never silently overwritten）。

市场索引源保存在同目录的 `sources.json`；索引文档本身由页面在浏览器端拉取（需允许跨源读取，GitHub raw 与 jsDelivr 均满足）。/ Market index sources live in `sources.json` beside the store; index documents are fetched by the page in the browser (sources must allow cross-origin reads, which GitHub raw and jsDelivr do).

## 卸载行为 / Removal

停用或卸载本插件会移除侧边栏入口、雷达页面、`plugin_radar` 工具与数据路由，不影响其他面板与会话；已保存的数据文件保留在上述位置。

Disabling or removing the plugin removes its sidebar entry, radar page, `plugin_radar` tool, and data route, leaving unrelated panels and sessions untouched; the stored data file remains at the location above.

## 安装 / Install

npm 包名 / package name: `dsh-radar-forge`（尚未发布到 npm / not yet published to npm）。

当前可从 Git 安装：在 DSH 中对智能体说"帮我安装插件 `git+https://github.com/b2fhraymond-cdut/dsh-radar-forge.git`"，或在插件页的安装入口填入该规格。

Install from Git for now: ask your DSH agent to install `git+https://github.com/b2fhraymond-cdut/dsh-radar-forge.git`, or enter that spec in the Plugins page install dialog.

## 同类项目 / Related

- [dsh-plugin-radar](https://www.npmjs.com/package/dsh-plugin-radar)（npm，第三方 / third-party）：浮动胶囊式的 GitHub `topic:dsh-plugin` 扫描器与一键安装器，面向较早版本的 DSH。与本项目互补：它偏"扫描 + 安装"，本项目偏"跨会话台账 + 锻造工作流 + 可订阅的公开索引"。/ A floating-capsule GitHub scanner and one-click installer built for earlier DSH versions. Complementary: it focuses on scanning and installing; this project focuses on a cross-session ledger, the forge workflow, and a subscribable public index.

## 社区索引 / Community index

`tools/build-index.mjs` 扫描 GitHub（`topic:dsh-plugin`）与 npm（`keywords:dsh-plugin`），对插件清单做结构校验（`dsh.bundle`/`dsh.client` 声明 + 合法包名 + SemVer 版本），生成格式 1 的 `docs/community-index.json`——雷达市场页与 DSH Discover 页都可以订阅。GitHub Actions 工作流每周自动重建。

`tools/build-index.mjs` scans GitHub (`topic:dsh-plugin`) and npm (`keywords:dsh-plugin`), structurally verifies plugin manifests, and writes the format-1 index `docs/community-index.json`, subscribable by both the radar Market view and the DSH Discover tab. A GitHub Actions workflow rebuilds it weekly.

订阅地址 / Subscription URLs:

- jsDelivr（大陆推荐 / recommended in mainland China）: `https://cdn.jsdelivr.net/gh/b2fhraymond-cdut/dsh-radar-forge@main/docs/community-index.json`
- GitHub raw: `https://raw.githubusercontent.com/b2fhraymond-cdut/dsh-radar-forge/main/docs/community-index.json`

手动构建 / Manual build（Node ≥ 18；代理环境需同时设置 `NODE_USE_ENV_PROXY=1` 与 `HTTPS_PROXY`）:

```sh
GITHUB_TOKEN=... node tools/build-index.mjs --max-repos 500
```

收录仅为结构校验，**不是安全审计**；安装前请自行甄别。/ Inclusion is structural verification only, **not** a security audit; review a plugin before installing.

## 版本 / Changelog

- **1.2.0**：市场视图（订阅格式 1 插件索引、浏览/搜索、复制安装规格、一键记入台账）；宿主端新增索引源管理与 track 写入；`plugin_radar` 新增 `addSource`/`removeSource` 动作。/ Market view with format-1 index subscriptions, install-spec copying, and track-into-ledger; host-side source management; tool `addSource`/`removeSource` actions.
- **1.1.0**：页面直接管理（状态修改、永久移除）、类型筛选、排序、状态统计条、卡片详情展开；`plugin_radar` 新增 `remove` 动作；数据路由支持 POST。/ On-page management, type filter, sorting, stat pills, expandable details; tool `remove` action; POST route.
- **1.0.0**：首版。雷达页、关键词搜索与状态筛选、`plugin_radar`（list/upsert）、只读 GET 路由。/ First release.
