<div align="center">

# 会话状态看板 · Session Status Board

**DSH 会话状态分类看板插件 — 一屏看清每个会话到底卡在哪一步。**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6.svg)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Node-%E2%89%A520-339933.svg)](https://nodejs.org/)
[![DSH Plugin](https://img.shields.io/badge/DSH-Plugin-247bbf.svg)](https://github.com/deepseek-ai/deepseek-harness)

[简体中文](README.md) · [English](README.en.md)

</div>

---

## 这是什么

`dsh-plugin-status-board` 是 DeepSeek Harness（DSH）的 Web UI 插件。本仓库基于 [ccclucky/dsh-plugin-status-board](https://github.com/ccclucky/dsh-plugin-status-board)，增加了对 DSH 待处理交互和异常终止会话的识别。

| 看板 | 判定规则 | 它回答的问题 |
| :--- | :--- | :--- |
| **待我决策** | 会话在等你审批、回答、审阅计划，或一轮执行因失败或异常中断而停住 | 「我现在必须处理什么？」 |
| **正在执行** | 会话仍在执行或自动重试，且没有等待你处理的事项 | 「后台在跑什么？」 |
| **完成未看** | 原本会显示在「近期记录」中，且 DSH 或看板仍标记为完成未读 | 「哪些结果我还没看？」 |
| **近期记录** | 其余会话中，在默认 7 天窗口内有活动的 | 「最近动过什么？」 |

每个可见会话只出现一次。「完成未看」从「近期记录」中提取有未读标记的会话，因此也受近期窗口和条数上限约束。「待我决策」和「正在执行」中的会话保留原位置，并用绿点表示未读状态。

## 界面

<p align="center">
  <img src="https://raw.githubusercontent.com/ccclucky/dsh-plugin-status-board/main/docs/demo/light-board.png" alt="侧栏目录树与浮窗看板" width="820">
</p>

| 目录树 + 环形分段按钮 | 浮窗决策题卡（演示数据） |
| :---: | :---: |
| ![侧栏目录树](https://raw.githubusercontent.com/ccclucky/dsh-plugin-status-board/main/docs/demo/light-tree.png) | ![决策题卡](https://raw.githubusercontent.com/ccclucky/dsh-plugin-status-board/main/docs/demo/light-card.png) |

| 深色主题 | 明细卡 / 展开 / 打开 / 收起 |
| :---: | :---: |
| ![深色主题](https://raw.githubusercontent.com/ccclucky/dsh-plugin-status-board/main/docs/demo/dark-board.png) | ![交互](https://raw.githubusercontent.com/ccclucky/dsh-plugin-status-board/main/docs/demo/demo-collapse.gif) |

> 侧栏 4 个状态目录；悬浮按钮打开完整看板。目录标记静止，会话行在待决策/进行中时呼吸或脉冲，完成未看的行带绿点。

---

## 功能

- **两个入口，各司其职**：侧栏「会话状态看板」行向下展开 **4 个状态目录**（像项目分组），点会话直接打开；悬浮入口弹出 **完整看板**。
- **悬浮入口是环形分段按钮**：44px 圆钮上的 SVG 圆环按四种状态的数量比例分段着色（决策→执行→完成未看→近期）；中心显示最要紧的数字——有待处理工作时显示「待我决策＋完成未看」之和，否则显示会话总数。悬停或聚焦弹出四状态明细卡。
- **悬浮入口可拖动**：拖到哪，面板就跟到哪（不再固定在下角）。位置会记住，下次打开还在原处；窗口变小或拔掉外接屏只会临时收进可视区，换回来仍是原来的摆放。拖到上半屏时面板自动改为向下展开。
- **完成未看独立成栏**：侧栏树、浮窗看板和环形按钮都单独显示「完成未看」。
- **行内完成提醒**：会话有未读结果时，状态记号右上角会显示小绿点。看板沿用 DSH 的未读状态，也会补记切到临时对话、轨迹或其他标签页，以及窗口退到后台期间，原会话产生的正常完成。
- **侧栏树是纯导航**：目录下是会话行，点击行为与工作区一致；不在树里放批准/回答按钮。
- **状态标记有形态与动效**：目录静止（待决策实心琥珀点、进行中蓝色弧线、近期灰点）；会话行动态（待决策空心琥珀环缓慢呼吸、进行中蓝色弧线脉冲、近期静止）。不旋转，减少动态偏好下自动关闭。
- **浮窗里的就地题卡**：浮窗的决策行可展开题目；`continued` 题直接提交，`open` 题仍指向会话里的官方题卡。
- **折叠记忆**：「待我决策」「正在执行」和「近期记录」的折叠状态由侧栏和浮窗共享，并保存在浏览器 `localStorage` 中，默认只折叠「近期记录」。「完成未看」在各入口默认展开，也可以临时折叠。
- **状态优先级正确**：等待用户决策的会话即使 Agent 仍在执行，也归入「待我决策」，不会被「正在执行」淹没。
- **实时跟随**：订阅 Harness 的会话列表和待处理交互状态，审批或回答结束后自动重新归类，无需轮询或重复扫描会话日志。
- **中英双语**：界面文案与插件管理页标题/描述均随 Harness 语言设置切换。
- **主题自适应**：配色全部取自 Harness 主题令牌，浅色/深色主题自动跟随。
- **键盘与读屏可用**：每块看板的标题是真实 `<h2>`，内部是展开/收起按钮（WAI-ARIA accordion 模式），带 `aria-expanded` 与始终可解析的 `aria-controls`；标签同时播报看板名、动作与数量。面板标题用 `aria-labelledby` 关联，DOM id 由 `useId` 生成，多开面板不冲突。
- **空状态与截断提示**：空看板、被数量上限截断的「近期记录」都有明确说明，不静默丢弃数据。

---

## 安装本 fork

在 DSH **设置 → 插件** 的安装入口粘贴以下地址。安装时会读取默认分支，仓库已包含 DSH 所需的构建产物。

```text
git+https://github.com/xiaohan2004/dsh-plugin-status-board.git
```

```bash
dsh plugin --profile web add "git+https://github.com/xiaohan2004/dsh-plugin-status-board.git"
```

将 `web` 换成实际使用的 profile。安装后启用插件，展开侧栏的「会话状态看板」或点击悬浮按钮即可使用。如果之前已从 GitHub 下载过并且启用失败，请先更新到默认分支的最新提交，再启用。

按包名 `dsh-plugin-status-board` 从 npm 安装，会取得[上游发布的版本](https://www.npmjs.com/package/dsh-plugin-status-board)。

安装需要以下构建产物。

```
lib/
├── index.js              # Host 半部（ESM，Cordis Loader 加载）
├── client.js             # Client 半部（__ModuleLoader__ 信封）
└── types/**/*.d.ts       # 类型声明
```

---

## 系统通知

在 DSH 的 **设置 → 会话状态看板** 中，可以分别设置「待我决策」和「完成未看」的通知与声音，也可以各发一条测试通知。这个页面排在 DSH 内置设置项之后，**设置 → 插件 → 会话状态看板 → 配置** 也提供同样的控件。两类通知和声音默认开启，设置保存在当前设备。浏览器询问通知权限时，可使用测试按钮授权。

- **待我决策** 会在后台出现新一轮审批、提问、计划审阅等待，或会话因异常停下时提醒。
- **完成未看** 会在本轮正常结束时提醒，可以先于 DSH 的未读绿点显示。

正在查看的回复页保持静默，其他会话在 DSH 前台也会弹通知。切到其他标签页、离开或最小化 DSH 后，原会话也会提醒。打开或刷新页面时从当前状态开始观察。点击通知会定位对应会话；在 DSH Windows 桌面端还会把窗口拉回前台（由一段隐藏运行的 PowerShell 完成），浏览器里仍由系统决定。Windows 把横幅收进通知中心后，Electron 不再把点击送进页面，因此桌面端把「提醒后 30 秒内回到窗口」当作这次点击并打开该会话，可在同一页面关掉。任务栏数字仅适用于提供应用徽标接口的已安装 Web 应用，当前 DSH Windows 桌面客户端没有向插件开放任务栏徽标接口。

## 配置项

配置写在 `cordis.patch.yml` 的插件行里，也可在 **Settings → Plugins → 本插件** 页面修改（由 `Config` schema 生成表单，带范围校验）。

```yaml
- insert:
    - id: status-board
      name: 'dsh-plugin-status-board'
      config:
        recentWindowHours: 168
        maxRecent: 20
        defaultCollapsed: recent
        showEmptyBuckets: true
```

| 配置项 | 类型 | 默认值 | 取值范围 | 说明 |
| :--- | :--- | :--- | :--- | :--- |
| `recentWindowHours` | number | `168` | 1 – 720 | 「近期记录」和「完成未看」共享的时间窗口（小时），默认 7 天。 |
| `maxRecent` | number | `20` | 1 – 200 | 「近期记录」和「完成未看」合计最多显示的行数。超出部分在「近期记录」中提示。 |
| `defaultCollapsed` | string | `recent` | `decision` / `executing` / `recent` / `none` / `all` | 初次加载时哪块看板处于折叠状态。用户一旦手动折叠过，以用户选择为准。 |
| `showEmptyBuckets` | boolean | `true` | `true` / `false` | 浮窗未在搜索时，是否显示空栏标题。 |

> 越界值会被**钳制**到合法范围，类型错误会**回退**到默认值，而不是让插件加载失败——手工编辑的配置写错一个数字，不应让整个面板白屏。

---

## 工作原理

```
┌─────────────────────────────┐        ┌──────────────────────────────┐
│ Host 半部 (Node)            │        │ Client 半部 (Browser)        │
│                             │        │                              │
│ Config schema 校验/钳制     │───────▶│ GET /status-board/config     │
│                             │  JSON  │   ↓ 失败则用文档默认值        │
│ 终止原因 → 会话投影         │───────▶│ 会话列表快照 ──┐              │
└─────────────────────────────┘        │   (Harness 已发布)            │
                                       │                ▼              │
                                       │      分类 / 排序 / 截断        │
                                       │                ▼              │
                                       │   sidebar.panellist → 行点击   │
                                       │     └─ portal 内联树（纯导航） │
                                       │   shell.overlay    → 悬浮入口  │
                                       │     └─ 环形分段按钮 + 浮窗看板  │
                                       │       + L2 题卡               │
                                       └──────────────────────────────┘
```

三个设计取舍：

1. **看板由 Client 半部计算**。客户端订阅 DSH 推送的会话列表和待处理交互，无需轮询。
2. **Host 半部发布配置和终止状态**。配置通过只读 JSON 路由返回。终止状态由已提交的会话事件推导，并随 DSH 会话列表发布。
3. **运行时数据在客户端适配**。`src/client/session-source.ts` 读取会话列表和投影，`src/client/pending-interactions.ts` 订阅 DSH 的待处理交互。

---

## 开发

用 Node.js 24 和 `package.json` 锁定的 pnpm 版本构建。修改会影响构建产物时，运行 `pnpm build`，同时提交更新后的 `lib/` 文件。

```bash
pnpm install --frozen-lockfile
pnpm typecheck   # tsc --noEmit，strict + exactOptionalPropertyTypes
pnpm test        # Vitest
pnpm build       # 清理 → 声明文件 → 两半部打包 → Client 信封包装 → 产物自检
pnpm verify      # 只跑构建产物自检（需先 build）
pnpm test:watch  # 监听模式
```

### 项目结构

```
dsh-plugin-status-board/
├── src/
│   ├── index.ts                 # Host 半部：配置路由、聚焦路由和终止状态投影
│   ├── window-focus.ts          # 桌面端点击通知后把窗口拉回前台（Windows 助手）
│   ├── shared/                  # 两半部共用的纯逻辑（无 Harness 依赖）
│   │   ├── board.ts             #   分类 / 排序 / 时间窗口 / 截断 / 折叠状态
│   │   ├── config.ts            #   配置默认值与边界钳制
│   │   ├── i18n.ts              #   双语字典、插值、相对时间
│   │   ├── route.ts             #   跨进程常量（路由路径、marker）
│   │   ├── turn-attention.ts    #   判断本轮终止后是否需要人工处理
│   │   └── types.ts             #   共享类型契约
│   └── client/
│       ├── index.tsx            # 插槽注册（侧栏行 + 浮动按钮 + 字典）
│       ├── overlay.tsx          # 行拦截 + 真内联树 portal + 悬浮入口/看板容器
│       ├── fab-geometry.ts      # 悬浮入口的位置记录、钳制与面板落点（纯函数）
│       ├── fab-drag.ts          # 拖动手势状态机（阈值、指针捕获、点击抑制）
│       ├── StatusMark.tsx       # 共享状态记号组件（树目录 / 会话行同源，含绿点角标）
│       ├── completion-unread.ts # 平台完成未读状态的读取、判定与计数
│       ├── Tree.tsx             # 侧栏 4 个状态目录 + 会话行（纯导航）
│       ├── Panel.tsx            # 浮窗看板 + 决策行题卡入口
│       ├── QuestionCard.tsx     # L2 题卡（continued 就地提交 / open 跳会话）
│       ├── store.ts             # 外部 store（useSyncExternalStore）
│       ├── session-source.ts    # 会话快照与投影 → 分类和题卡输入
│       ├── pending-interactions.ts # 订阅 DSH 的待处理交互
│       └── styles.ts            # 主题令牌驱动的样式
├── locale/{zh,en}.json          # 界面文案 + 插件管理页元数据
├── tests/                       # 单元测试和构建产物检查
├── scripts/                     # 清理与 Client 信封包装
├── cordis.patch.yml             # bundle 补丁（含默认配置）
└── tsdown.config.mjs            # 两半部独立构建（纯 ESM，见文件头注释）
```

### 测试覆盖

| 测试文件 | 覆盖内容 |
| :--- | :--- |
| `board.test.ts` | 分类优先级、排序稳定性、时间窗口、截断计数、折叠状态 |
| `config.test.ts` | 默认值、上下界钳制、非法类型回退 |
| `i18n.test.ts` | 中英键对齐、必需键校验、单遍占位符插值、相对时间 |
| `session-source.test.ts` | 会话快照适配、子会话和空白会话过滤、终止状态与手动继续信号、题目负载裁剪、异常行容错 |
| `pending-interactions.test.ts` | 识别待处理交互、兼容两种快照结构、按会话去重、结束或断开后清除状态 |
| `turn-attention.test.ts` | 失败、异常中断、退出登录，以及续跑和派生会话对终止状态的影响 |
| `completion-unread.test.ts` | 平台状态读取与容错（缺字段/未知会话/非布尔值一律视为未读=false）、计数边界 |
| `store.test.ts` | 订阅通知、变更检测、折叠持久化、配置晚到不覆盖用户选择、卸载语义 |
| `panel.test.tsx` | 服务端渲染：四栏看板（含完成未看提升与计数）、折叠、aria 关系可解析、加载/空/错误态、主题令牌、题卡展开/提交 |
| `overlay.test.tsx` | 悬浮入口开关、Esc/外部点击收起、焦点进入/返回、拖动与点击的分界、位置持久化与重置、方向键微调、控制器通知语义 |
| `fab-geometry.test.ts` | 位置记录的解析与容错、视口钳制（含窗口小于按钮）、面板半屏翻折与边缘避让、重置＝删键而非写默认值 |
| `nav-entry.test.tsx` | 行点击拦截、portal 内联树、纯导航会话行、56px 轨道隐藏、无 nav 降级、卸载清理 |
| `host.test.ts` | 配置路由 GET/HEAD/405、聚焦路由 POST/415、Allow 头、effect 清理、webServer 延迟挂载、终止状态投影注册 |
| `window-focus.test.ts` | 仅 Windows 与桌面父进程、命令编码与长度、节流、启动失败与超时回收 |
| `manifest.test.ts` | 清单/补丁/locale/图标/MIT/LICENSE 一致性 |
| `artifacts.test.ts` | 构建产物：Host 真实导出、Client 信封、React 外置、字典内联、样式未被改写 |

---

## 常见问题

**面板里看不到我的会话？**
看板只列出**顶层**会话：子 Agent 派生的会话（`origin: 'subagent'` 或带父会话 id 的行）已体现在父会话上；从未交换过消息的空白会话也没有状态可报，且其默认标题就是工作区名，容易读成幽灵行。这样列出的才是「你真正在对话的会话」。

**为什么某会话在「待我决策」里但它其实还在跑？**
等待你处理时，会话优先归入「待我决策」。看板读取 DSH 发布到会话界面的待处理交互，包括权限审批、阻塞式提问和计划审阅，并支持 DSH 用同一接口发布的其他交互。定时提问也可通过 `userQuestions.active` 识别。同一个会话只计一次，点开后可以在会话里处理。

**跑到一半报错，会归到哪里？**

- DSH 还在自动重试时，归入「正在执行」。
- 本轮已因模型、工具或配置错误而终止，或因崩溃等原因异常中断，归入「待我决策」。打开会话可以清除 DSH 的未读提醒，待决策状态会保留到会话开始下一轮。
- 你主动停止或本轮正常结束后，仍标记未读的会话会在近期范围内显示为「完成未看」。

全局登录提示本身没有对应的会话；如果某个会话因此失败，或 DSH 因退出登录而中断该会话，它会归入「待我决策」。旧宿主若不提供终止状态投影，看板仍能识别 DSH 已发布的「继续生成」信号。

浏览器刷新后，来自待处理卡的状态会在 DSH 重新发布后显示。

团队任务的 `pending` 状态**不参与判定**：实测持久化日志里一条明确记录只有 `id/revision/subject/status`，没有 `ready` 字段，而工单结束后其任务行会永远停留在 `pending`。早先版本按它判定，结果把六天前就完成的会话钉在了「待我决策」上。

**点击会话行会怎样？**
侧栏树和浮窗看板都通过 Harness 的 `uiWorkspace.openSession` 跳到该会话。若当前配置未提供该服务，行会渲染成静态文本而不是可点按钮——界面不会给出点不动的假按钮。

**折叠状态存在哪里？**
浏览器 `localStorage`，键名 `dsh-plugin-status-board.collapse.v1`。侧栏树的目录和浮窗的三块判定栏共用这份折叠状态；清除该项即恢复配置里的默认折叠方式。隐私模式下写入失败会自动降级为仅本次页面有效。悬浮入口的位置存在另一个键 `dsh-plugin-status-board.fab.v1`，两者都是用户偏好数据。

**「完成未看」的会话刷新后不见了？**
DSH 和看板都只在当前页面保留完成未读状态。回到原会话的对话页，或该会话开始下一轮时，看板会清掉补记的未读标记。刷新会根据当前状态重建基线。

**卸载插件后残留什么？**
DOM 不残留。样式、侧栏树和监听器随组件卸载。浏览器 `localStorage` 会保留折叠状态、悬浮入口位置和系统通知偏好。

---

## 发布说明

本 fork 通过 GitHub 默认分支和 Release 标签分发。Release 标签应与 `package.json` 的版本匹配。[npm 发布工作流](.github/workflows/release.yml) 只在上游仓库发布 npm 包。

日常改动由 [CI](.github/workflows/ci.yml) 验证，包含类型检查、构建、测试和打包检查。发布前的版本校验及操作说明见 [AGENTS.md](AGENTS.md)。

---

## 许可

[MIT](LICENSE) © 2026 CCLUCKY

---

<div align="center">

**会话状态看板** — 不用翻列表，一眼看出谁在等你。

</div>
