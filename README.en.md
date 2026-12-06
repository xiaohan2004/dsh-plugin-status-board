<div align="center">

# Session Status Board

**A DSH plugin that sorts your sessions into collapsible boards — so you can see at a glance where every session actually stands.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6.svg)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Node-%E2%89%A520-339933.svg)](https://nodejs.org/)
[![DSH Plugin](https://img.shields.io/badge/DSH-Plugin-247bbf.svg)](https://github.com/deepseek-ai/deepseek-harness)

[简体中文](README.md) · English

</div>

---

## What it is

`dsh-plugin-status-board` is a Web UI plugin for DeepSeek Harness (DSH). This fork of [ccclucky/dsh-plugin-status-board](https://github.com/ccclucky/dsh-plugin-status-board) also detects pending interactions and sessions that stopped unexpectedly.

| Board | Rule | The question it answers |
| :--- | :--- | :--- |
| **Needs my decision** | The session needs an approval, an answer, or a plan review, or its turn stopped with a failure or interruption | “What must I handle now?” |
| **Running** | The session is still working or retrying automatically, with nothing pending for you | “What is running in the background?” |
| **Completed unread** | The session would appear under “Recent records” and DSH or the board still marks its completion unread | “What finished without me seeing the result?” |
| **Recent records** | Everything else that saw activity inside the default 7-day window | “What moved recently?” |

Each visible session appears once. “Completed unread” draws from “Recent records” after applying the recent time window and row limit. Sessions under “Needs my decision” or “Running” stay in place and show a green dot for unread results.

## Screenshots

<p align="center">
  <img src="https://raw.githubusercontent.com/ccclucky/dsh-plugin-status-board/main/docs/demo/light-board.png" alt="Sidebar tree and floating board" width="820">
</p>

| Sidebar tree + donut entry | Decision card (demo data) |
| :---: | :---: |
| ![Sidebar tree](https://raw.githubusercontent.com/ccclucky/dsh-plugin-status-board/main/docs/demo/light-tree.png) | ![Decision card](https://raw.githubusercontent.com/ccclucky/dsh-plugin-status-board/main/docs/demo/light-card.png) |

| Dark theme | Tally card / expand / open / collapse |
| :---: | :---: |
| ![Dark theme](https://raw.githubusercontent.com/ccclucky/dsh-plugin-status-board/main/docs/demo/dark-board.png) | ![Interaction](https://raw.githubusercontent.com/ccclucky/dsh-plugin-status-board/main/docs/demo/demo-collapse.gif) |

> Four status folders in the sidebar; the floating entry opens the full board. Folder marks are static; session rows breathe or pulse while a decision or run is live, and carry a green dot when a completion went unopened.

---

## Features

- **Two entry surfaces, split by job** — the sidebar row expands **4 status folders** (like project groups); a session row opens that session. The floating entry opens the **full board**.
- **The floating entry is a segmented donut button** — a 44px round button whose SVG ring is divided into four arcs coloured by each state's share (decision → running → unread → recent). The centre shows the number that matters most: the sum of "needs my decision" and "completed unread" when any is pending, otherwise the session total. Hovering or focusing expands a four-status tally card.
- **A draggable floating entry**: move it anywhere and the board follows, because the panel derives its
  placement from the entry rather than from a fixed corner. The position is remembered; shrinking the
  window or unplugging a monitor only pulls it back into view temporarily. In the upper half of the
  viewport the panel flips to open downward.
- **Completed unread has its own section** — the sidebar tree, floating board, and ring button each show “Completed unread” separately.
- **A completion reminder on rows** — a session with an unread result gets a small green dot on its status mark. The board uses DSH's unread state and also tracks successful completions in the selected conversation while another DSH panel or conversation tab is visible, or while the browser tab or window is in the background.
- **The sidebar tree is navigation only** — click a session exactly like the Workspace browser; no approval or answer controls live in the tree.
- **Status marks carry state, not just colour** — directories are static (a filled amber dot, a blue arc, a grey dot); session rows move only when it matters (a hollow amber ring breathes for decisions, a blue arc pulses for work in flight, history stays still). Nothing rotates; motion switches off under reduced-motion.
- **A draggable floating entry**: move it anywhere and the board follows, because the panel derives its
  placement from the entry rather than from a fixed corner. The position is remembered; shrinking the
  window or unplugging a monitor only pulls it back into view temporarily. In the upper half of the
  viewport the panel flips to open downward.
- **Inline question card in the floating board** — decision rows expand; `continued` questions submit in place, while `open` questions point at the session's own card.
- **Remembers collapse choices** — “Needs my decision”, “Running”, and “Recent records” share browser-local collapse preferences between the sidebar and floating panel. “Recent records” starts collapsed by default. “Completed unread” starts expanded in both places, and you can collapse it temporarily.
- **Correct precedence** — a session waiting on your decision lands on the decision board even while its agent is still running; it never drowns in "Running".
- **Live updates** — subscribes to the session list and pending interactions that Harness publishes. The board updates when an approval or question settles, without polling or re-scanning session logs.
- **Bilingual** — UI copy and the Plugin Manager's title/description follow the Harness language setting (Chinese / English).
- **Theme-aware** — every colour comes from Harness theme tokens, so light and dark themes follow automatically.
- **Keyboard and screen-reader accessible** — each board's title is a real `<h2>` wrapping a disclosure `<button>` (the WAI-ARIA accordion pattern), with `aria-expanded` and an `aria-controls` that always resolves; the label announces the board, the action and the row count. The panel is named via `aria-labelledby`, and DOM ids come from `useId`, so two mounted panels never collide.
- **Honest empty and truncation states** — an empty board and a capped "Recent records" board both say so; nothing is dropped silently.

---

## Install this fork

Paste this URL into the installer under **Settings → Plugins**. It installs from the default branch, which includes the files DSH needs to load the plugin.

```text
git+https://github.com/xiaohan2004/dsh-plugin-status-board.git
```

```bash
dsh plugin --profile web add "git+https://github.com/xiaohan2004/dsh-plugin-status-board.git"
```

Replace `web` with the profile you use. Once installed, enable the plugin and open **Session Status Board** from the sidebar or the floating button. If an earlier GitHub install failed to enable, update to the latest commit on the default branch before enabling it.

Installing by the package name `dsh-plugin-status-board` from npm fetches the [upstream release](https://www.npmjs.com/package/dsh-plugin-status-board).

The installation uses these build outputs.

```
lib/
├── index.js              # Host half (ESM, loaded by the Cordis Loader)
├── client.js             # Client half (__ModuleLoader__ envelope)
└── types/**/*.d.ts       # Type declarations
```

---

## System notifications

Open **Settings → Session Status Board** to set notifications and sound for “Needs my decision” and “Completed unread,” or send a test for either type. The page follows DSH's built-in settings entries. The plugin's Configuration pane has the same controls. Both types and sounds are enabled by default, and preferences are stored on the current device. In a browser, use a test button to grant notification permission when prompted.

- **Needs my decision** alerts you when a background session starts waiting for approval, an answer, or a plan review, or stops unexpectedly.
- **Completed unread** alerts you when a turn ends successfully. The alert can arrive before DSH shows an unread dot.

The reply page you are viewing stays quiet. Other sessions can send alerts while DSH has focus. The selected session can also send alerts while you switch tabs, leave DSH, or minimize its window. Opening or reloading DSH starts from the current session state. Clicking an alert opens its session; in the DSH Windows desktop client it also brings the window back to the front through a short hidden PowerShell command, while in a browser the operating system decides. Once Windows moves a banner into the notification center, Electron no longer delivers that click to the page, so the desktop client treats returning to the window within 30 seconds of an alert as that click and opens its session; the same settings page can turn that off. The icon count requires an installed web app with app badge support. The current Windows desktop client does not expose a taskbar badge API to plugins.

## Configuration

Configuration lives on the plugin row in `cordis.patch.yml`, and can also be edited in **Settings → Plugins → this plugin** (the `Config` schema renders the form, with range validation).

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

| Option | Type | Default | Range | Description |
| :--- | :--- | :--- | :--- | :--- |
| `recentWindowHours` | number | `168` | 1 – 720 | Time window in hours, shared by “Recent records” and “Completed unread”. Defaults to 7 days. |
| `maxRecent` | number | `20` | 1 – 200 | Maximum rows across “Recent records” and “Completed unread” combined. “Recent records” shows the overflow count. |
| `defaultCollapsed` | string | `recent` | `decision` / `executing` / `recent` / `none` / `all` | Which board(s) start collapsed on first load. Once the user toggles a board, their choice wins. |
| `showEmptyBuckets` | boolean | `true` | `true` / `false` | Whether to show headers for empty sections in the floating panel when no search filter is active. |

> Out-of-range numbers are **clamped**, wrong types **fall back** to the default. A typo in a hand-edited patch must never blank the whole panel.

---

## How it works

```
┌─────────────────────────────┐        ┌──────────────────────────────┐
│ Host half (Node)            │        │ Client half (Browser)        │
│                             │        │                              │
│ Config schema validate/clamp│───────▶│ GET /status-board/config     │
│                             │  JSON  │   ↓ on failure: defaults     │
│ Turn outcome projection     │───────▶│ session-list snapshot ──┐    │
└─────────────────────────────┘        │   (Harness publishes it)│    │
                                       │                         ▼    │
                                       │     classify / sort / cap    │
                                       │                         ▼    │
                                       │  sidebar.panellist → row click│
                                       │    └─ inline tree (navigation)│
                                       │  shell.overlay    → floating  │
                                       │    entry (donut) → board+card │
                                       └──────────────────────────────┘
```

Three deliberate trade-offs:

1. **The board is computed in the Client half.** It subscribes to the session list and pending interactions published by DSH, without polling.
2. **The Host publishes configuration and terminal turn status.** A read-only JSON route serves configuration. The terminal status is projected from committed session events and travels with the DSH session list.
3. **The Client adapts runtime data.** `src/client/session-source.ts` reads the session list and projections. `src/client/pending-interactions.ts` subscribes to pending interactions.

---

## Development

Build with Node.js 24 and the pnpm version pinned in `package.json`. When a change affects the build output, run `pnpm build` and commit the updated `lib/` files.

```bash
pnpm install --frozen-lockfile
pnpm typecheck   # tsc --noEmit, strict + exactOptionalPropertyTypes
pnpm test        # Vitest
pnpm build       # clean → declarations → both halves → Client envelope wrap → self-check
pnpm verify      # artefact self-check only (run pnpm build first)
pnpm test:watch  # watch mode
```

### Layout

```
dsh-plugin-status-board/
├── src/
│   ├── index.ts                 # Host half: config and focus routes, terminal turn projection
│   ├── window-focus.ts          # raise the Desktop window after a notification click (Windows helper)
│   ├── shared/                  # Pure logic shared by both halves (no Harness import)
│   │   ├── board.ts             #   classify / sort / window / cap / collapse
│   │   ├── config.ts            #   defaults and clamping
│   │   ├── i18n.ts              #   dictionaries, interpolation, relative time
│   │   ├── route.ts             #   cross-process constants
│   │   ├── turn-attention.ts    #   whether an ended turn needs attention
│   │   └── types.ts             #   shared type contract
│   └── client/
│       ├── index.tsx            # slot registration (sidebar row + floating button + dicts)
│       ├── overlay.tsx          # row capture + inline tree portal + floating entry/board
│       ├── fab-geometry.ts      # entry position record, clamping and panel placement (pure)
│       ├── fab-drag.ts          # drag gesture state machine (threshold, capture, click suppression)
│       ├── StatusMark.tsx       # shared status-mark component (folders/rows, incl. green dot)
│       ├── completion-unread.ts # reading, testing and counting the platform's unread state
│       ├── Tree.tsx             # the 4 status folders + session rows (navigation only)
│       ├── Panel.tsx            # floating board + decision-row card entry
│       ├── QuestionCard.tsx     # L2 card (continued submits / open jumps)
│       ├── store.ts             # external store (useSyncExternalStore)
│       ├── session-source.ts    # session snapshots and projections → board and cards
│       ├── pending-interactions.ts # subscription to DSH pending interactions
│       └── styles.ts            # theme-token-driven styles
├── locale/{zh,en}.json          # UI copy + Plugin Manager metadata
├── tests/                       # unit tests and build checks
├── scripts/                     # clean + Client envelope wrapper
├── cordis.patch.yml             # bundle patch (with default config)
└── tsdown.config.mjs            # two independent builds (plain ESM; see its header)
```

### Test coverage

| File | Covers |
| :--- | :--- |
| `board.test.ts` | precedence, stable ordering, time window, truncation counts, collapse state |
| `config.test.ts` | defaults, clamping, wrong-type fallback |
| `i18n.test.ts` | zh/en key parity, required-key validation, single-pass interpolation, relative time |
| `session-source.test.ts` | snapshot adaptation, subagent and blank-session filtering, ended-turn status and manual continuation, question payloads, malformed rows |
| `pending-interactions.test.ts` | pending interactions, both snapshot formats, counting each session once, clearing on settlement or disconnect |
| `turn-attention.test.ts` | failures, interruptions, sign-out, and what happens when a session resumes or is forked |
| `completion-unread.test.ts` | reading the platform status and tolerating its absence (missing field / unknown session / non-boolean all mean "not unread"), counting boundaries |
| `store.test.ts` | subscriptions, change detection, collapse persistence, late config must not clobber a click |
| `panel.test.tsx` | server-rendered: the four board sections (unread lift-out and counting included), collapse, resolvable aria relations, loading/empty/error, theme tokens, card expand/submit |
| `fab-geometry.test.ts` | position parsing and tolerance, viewport clamping (including a window smaller than the entry), half-screen panel flip and edge avoidance, reset as key deletion rather than writing defaults |
| `overlay.test.tsx` | floating-entry open/close, Escape and outside-press dismissal, focus in/out, drag-versus-click boundary, position persistence and reset, arrow-key nudging, decision badge, controller semantics |
| `nav-entry.test.tsx` | row click capture, inline tree portal, navigation-only rows, 56px rail hiding, no-nav fallback, cleanup |
| `host.test.ts` | GET/HEAD/405 handling, Allow header, POST/415 focus route, effect cleanup, late-mounting webServer, ended-turn projection registration |
| `window-focus.test.ts` | Windows-only and Desktop-parent guards, command encoding and length, throttling, spawn failure and timeout cleanup |
| `manifest.test.ts` | manifest / patch / locale / icon / MIT LICENSE consistency |
| `artifacts.test.ts` | built output: real Host exports, Client envelope, external React, inlined dicts, unrewritten styles |

---

## FAQ

**Why don't I see some of my sessions?**
The board lists top-level sessions only. Sessions spawned as **subagent children** (`origin: 'subagent'`, or a row carrying a parent id) are already reflected on their parent, and a **blank** session that never exchanged a message has no state to report — its default title is just the workspace name, which reads as a phantom row.

**A session is on "Needs my decision" but it is still running — why?**
A session waiting on you goes to the decision board first. The board reads pending interactions published by DSH, including permission approvals, blocking questions, plan reviews, and other interaction types DSH publishes through the same interface. It also reads timed questions from `userQuestions.active`. Each session counts once. Open it to handle the pending interaction.

**Where does a run that fails midway go?**

- While DSH is retrying automatically, it stays on “Running”.
- If a model, tool, or configuration error ends the turn, or DSH records a crash interruption, it goes to “Needs my decision”. Opening the session can clear its unread reminder. The decision stays until a new turn starts.
- After a user stop or successful turn, an unread session appears under “Completed unread” if it fits in the recent list.

A global sign-in prompt has no session ID. A session that fails or is interrupted because the account signed out goes to “Needs my decision”. If an older Host has no terminal-turn projection, the board can still read the manual-continuation signal published by DSH.

After a browser reload, the board reflects a pending card when DSH republishes it.

Team-task `pending` rows deliberately play no part: on disk a task row carries only `id/revision/subject/status` (there is no `ready` field), and a finished ticket keeps its rows `pending` forever. An earlier version keyed on them and pinned sessions that had ended days earlier to the decision board.

**What happens when I click a session row?**
Both the sidebar tree and the floating board navigate through the Harness `uiWorkspace.openSession` service. When that service is not part of the composition, rows render as static text rather than as buttons that do nothing.

**Where is the collapse state stored?**
Browser `localStorage` under `dsh-plugin-status-board.collapse.v1`. The sidebar folders and the three classifier sections share this state; clear the key to fall back to the configured default. If storage is unavailable (private mode), the choice degrades to this page's lifetime automatically. The floating entry's position lives under a separate key, `dsh-plugin-status-board.fab.v1`; both are user preference data.

**Why did my "Completed unread" sessions vanish after a reload?**
DSH and the board keep completion reminders in memory for the current page. Returning to the conversation's reply tab or starting a new run clears the board's additional unread reminder. Reloading builds a fresh baseline from the current state.

**What is left behind after uninstall?**
The styles, sidebar tree, and listeners are removed on unmount. Browser `localStorage` keeps collapse, floating entry position, and system notification preferences.

---

## Releases

This fork is distributed through the default GitHub branch and release tags. The release tag should match the version in `package.json`. The [npm release workflow](.github/workflows/release.yml) publishes the npm package from the upstream repository only.

[CI](.github/workflows/ci.yml) checks types, builds the plugin, runs tests, and verifies the package. See [AGENTS.md](AGENTS.md) for version checks and release steps.

---

## License

[MIT](LICENSE) © 2026 CCLUCKY
