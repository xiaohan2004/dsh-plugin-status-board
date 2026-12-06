window.__ModuleLoader__.load({
  id: "dsh-plugin-status-board",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
let react = require("react");
let react_dom = require("react-dom");
let react_jsx_runtime = require("react/jsx-runtime");
// locale/en.json
var en_default = {
	meta: {
		"title": "Session Status Board",
		"description": "View sessions by status: needs a decision, running, completed unread, or recently active. Find pending approvals, questions, and sessions that stopped unexpectedly."
	},
	notification: {
		"settings": "System notifications",
		"help": "The reply page you are viewing stays quiet. Other sessions can alert you, and alerts continue when you switch tabs or leave DSH. Send a test to check the banner and sound.",
		"permissionRequired": "Automatic alerts require notification permission.",
		"enable": "Allow system notifications",
		"decision": "Needs my decision",
		"completed": "Completed unread",
		"decisionDescription": "Alerts you when a session needs approval, an answer, or plan review, or stops unexpectedly.",
		"completedDescription": "Alerts you when a session finishes successfully.",
		"soundLabel": "Notification sound",
		"sound": "Sound for {kind}",
		"test": "Test {kind}",
		"sendTest": "Send test notification",
		"testing": "Sending…",
		"testBody": "This is a test notification from Session Status Board.",
		"sent": "Sent a test notification to the system.",
		"denied": "Notifications are blocked. Check the app or browser notification settings.",
		"unavailable": "This environment cannot send system notifications.",
		"badge": "App icon badge",
		"badgeDescription": "Show the count of sessions that need a decision or have unread results.",
		"badgeUnavailable": "This environment does not expose app icon badges.",
		"returnOnActivate": "Open the session that sent the notification when the window comes back",
		"returnOnActivateDescription": "On Windows, clicking a notification in the notification center never reaches DSH, so the session does not switch. With this on, returning to the DSH window within 30 seconds of a notification — from the notification center, the tray icon, or the taskbar — counts as that click and opens that session. Turn it off to switch only when you click the banner itself.",
		"returnOnActivateUnavailable": "Only DSH Desktop needs this: a browser tab receives the notification click itself.",
		"lastClick": "Last notification click received: {time}",
		"lastClickFailed": "but the switch failed: {message}"
	},
	panel: {
		"title": "Session Status Board",
		"shortTitle": "Sessions",
		"subtitle": "Sessions grouped by state"
	},
	bucket: {
		"decision": "Needs my decision",
		"executing": "Running",
		"recent": "Recent records",
		"decisionHint": "These sessions need your input or stopped unexpectedly",
		"executingHint": "The agent is working",
		"recentHint": "Active in the last {hours} hours",
		"empty": "No sessions",
		"expand": "Expand “{name}”: {count} sessions",
		"collapse": "Collapse “{name}”: {count} sessions",
		"decisionUnit": "waiting on you",
		"executingUnit": "running",
		"recentUnit": "recent",
		"decisionEmpty": "Nothing waiting on you",
		"executingEmpty": "Nothing running",
		"unread": "Completed unread",
		"unreadHint": "These sessions finished running while you were away",
		"unreadEmpty": "No unread completed sessions",
		"unreadUnit": "completed unread",
		"unopened": "unopened",
		"recentEmpty": "No recent activity",
		"recentHintDays": "Active in the last {days} days"
	},
	state: {
		"loading": "Reading sessions…",
		"empty": "No sessions to show yet",
		"error": "Could not read sessions; the board may be incomplete",
		"retry": "Retry",
		"noMatch": "No matching sessions"
	},
	summary: {
		"total": "Sessions: {total}",
		"truncated": "Hidden older sessions: {count}"
	},
	time: {
		"justNow": "just now",
		"minutesAgo": "{count} min ago",
		"hoursAgo": "{count} h ago",
		"daysAgo": "{count} d ago",
		"unknown": "time unknown"
	},
	action: {
		"open": "Open session",
		"refresh": "Refresh board",
		"filter": "Filter sessions",
		"close": "Hide board",
		"resetPosition": "Reset position",
		"answer": "Answer"
	},
	detail: { "label": "Board:" },
	a11y: {
		"panel": "Session status board panel",
		"running": "Running",
		"decision": "Needs decision",
		"idle": "Idle",
		"unknown": "State unknown"
	},
	tree: {
		"label": "Session status folders",
		"session": "Open session “{name}”",
		"unopened": "Finished, not opened yet"
	},
	question: {
		"label": "Needs your answer",
		"detail": "View question detail",
		"custom": "Other answer…",
		"skipHint": "Leave empty to skip",
		"submit": "Submit answer",
		"submitting": "Submitting…",
		"sent": "Submitted; waiting for the agent",
		"openNotice": "This question is still waiting in the session. Open it to answer.",
		"openSession": "Open session",
		"unavailable": "Answering is unavailable here. Open the session to answer.",
		"error": "Submit failed: {message}"
	}
};
// locale/zh.json
var zh_default = {
	meta: {
		"title": "会话状态看板",
		"description": "按待我决策、正在执行、完成未看和近期记录查看会话。待审批、待回答或因异常停下的会话会集中显示。"
	},
	notification: {
		"settings": "系统通知",
		"help": "正在查看的回复页保持静默，其他会话照常提醒。切到其他标签页或离开 DSH 时也会收到通知。可发送测试通知来检查弹窗和声音。",
		"permissionRequired": "自动通知需要系统通知权限。",
		"enable": "允许系统通知",
		"decision": "待我决策",
		"completed": "完成未看",
		"decisionDescription": "会话等待审批、回答或计划审阅，或因异常停下时提醒。",
		"completedDescription": "会话正常完成时提醒。",
		"soundLabel": "通知声音",
		"sound": "{kind}声音",
		"test": "测试{kind}",
		"sendTest": "发送测试通知",
		"testing": "正在发送…",
		"testBody": "这是一条来自会话状态看板的测试通知。",
		"sent": "已向系统发送测试通知。",
		"denied": "系统通知已被拦截，请在应用或浏览器的通知设置中允许通知。",
		"unavailable": "当前环境无法发送系统通知。",
		"badge": "应用图标数字",
		"badgeDescription": "在应用图标上显示待决策和完成未看的会话数。",
		"badgeUnavailable": "当前环境没有提供应用图标数字提醒。",
		"returnOnActivate": "回到窗口时打开发送通知的会话",
		"returnOnActivateDescription": "Windows 上从「通知中心」点开通知时，这次点击送不到 DSH，会话不会切换。开启后，通知弹出 30 秒内你回到 DSH 窗口（从通知中心、托盘图标或任务栏回来都算），就当作点了这条通知，直接打开该会话；关掉后只有点屏幕上的通知横幅才会切换。",
		"returnOnActivateUnavailable": "只有 DSH 桌面端需要它：浏览器标签页能自己收到通知的点击。",
		"lastClick": "最近一次收到通知点击：{time}",
		"lastClickFailed": "但没有切换成功：{message}"
	},
	panel: {
		"title": "会话状态看板",
		"shortTitle": "会话状态",
		"subtitle": "按状态聚合的会话视图"
	},
	bucket: {
		"decision": "待我决策",
		"executing": "正在执行",
		"recent": "近期记录",
		"decisionHint": "这些会话有待处理交互，或因异常停下",
		"executingHint": "Agent 正在处理",
		"recentHint": "最近 {hours} 小时内有动静",
		"empty": "暂无会话",
		"expand": "展开「{name}」（{count} 个会话）",
		"collapse": "收起「{name}」（{count} 个会话）",
		"decisionUnit": "件事等你拍板",
		"executingUnit": "个正在跑",
		"recentUnit": "条近期记录",
		"decisionEmpty": "没有等你拍板的事",
		"executingEmpty": "没有正在执行的会话",
		"unread": "完成未看",
		"unreadHint": "这些会话已执行完成，等待查看结果",
		"unreadEmpty": "没有完成未看的会话",
		"unreadUnit": "个完成未看",
		"unopened": "未看",
		"recentEmpty": "近期没有动静",
		"recentHintDays": "最近 {days} 天内有动静"
	},
	state: {
		"loading": "正在读取会话…",
		"empty": "还没有可展示的会话",
		"error": "读取会话失败，看板可能不完整",
		"retry": "重试",
		"noMatch": "没有匹配的会话"
	},
	summary: {
		"total": "共 {total} 个会话",
		"truncated": "另有 {count} 个较早会话未显示"
	},
	time: {
		"justNow": "刚刚",
		"minutesAgo": "{count} 分钟前",
		"hoursAgo": "{count} 小时前",
		"daysAgo": "{count} 天前",
		"unknown": "时间未知"
	},
	action: {
		"open": "打开会话",
		"refresh": "刷新看板",
		"filter": "筛选会话",
		"close": "收起看板",
		"resetPosition": "重置位置",
		"answer": "回答"
	},
	detail: { "label": "看板：" },
	a11y: {
		"panel": "会话状态看板面板",
		"running": "执行中",
		"decision": "待决策",
		"idle": "空闲",
		"unknown": "状态未知"
	},
	tree: {
		"label": "会话状态目录",
		"session": "打开会话「{name}」",
		"unopened": "已完成，尚未查看"
	},
	question: {
		"label": "待你回答",
		"detail": "查看题目详情",
		"custom": "其他回答…",
		"skipHint": "不选视为跳过",
		"submit": "提交回答",
		"submitting": "提交中…",
		"sent": "已提交，等待 Agent 接收",
		"openNotice": "这道题仍在会话前台等待，请打开会话回答。",
		"openSession": "打开会话",
		"unavailable": "当前环境没有回答通道，请打开会话回答。",
		"error": "提交失败：{message}"
	}
};
// src/shared/i18n.ts
/**
* Bilingual copy: dictionary loading, key typing, interpolation and relative
* time formatting.
*
* The dictionaries are the JSON files under `locale/`, which the Harness also
* reads (without activating the plugin) for the Plugin Manager's
* `meta.title` / `meta.description`. Importing the same files keeps the
* shipped resources and the rendered UI in lockstep; `tests/i18n.test.ts`
* fails if either locale loses a key the other one has.
* @module dsh-plugin-status-board/shared/i18n
*/
/**
* Dotted paths every locale file must provide.
*
* Only the keys a *missing* one would visibly break are required: the Plugin
* Manager's metadata, the three board names, and the empty/error copy. A
* missing decorative key degrades to the English phrase through
* {@link createTranslate}; a missing board name would render a raw dotted key in
* the primary navigation, which is a defect worth reporting once.
*/
const REQUIRED_PATHS = [
	"meta.title",
	"meta.description",
	"panel.title",
	"panel.subtitle",
	"bucket.decision",
	"bucket.executing",
	"bucket.recent",
	"bucket.expand",
	"bucket.collapse",
	"state.empty",
	"state.error",
	"summary.total"
];
/** Report which required paths a raw locale file is missing. */
function missingLocalePaths(value) {
	return REQUIRED_PATHS.filter((path) => typeof lookup(value, path) !== "string");
}
/**
* Validate a locale resource and fall back when it is incomplete.
*
* The build ships these files, so an incomplete one means a packaging defect;
* the panel still has to render, so the fallback dictionary wins and the defect
* is reported once on the console instead of surfacing as raw dotted keys in the
* sidebar.
*
* @param id - locale id, for the report.
* @param raw - the imported JSON value.
* @param fallback - already-validated dictionary to use when `raw` is
*   incomplete.
*/
function loadDictionary(id, raw, fallback) {
	const missing = missingLocalePaths(raw);
	if (missing.length === 0) return raw;
	console.error(`[dsh-plugin-status-board] locale/${id}.json is missing ${missing.join(", ")}` + (fallback === void 0 ? "" : "; falling back to en"));
	return fallback ?? raw;
}
const enDictionary = loadDictionary("en", en_default, void 0);
/** The two dictionaries, keyed by locale id. */
const DICTIONARIES = {
	zh: loadDictionary("zh", zh_default, enDictionary),
	en: enDictionary
};
/** The locale namespace registered with the Harness locale service. */
const LOCALE_NAMESPACE = "statusBoard";
/** Resolve a Harness locale id (`zh-CN`, `en-US`, …) to a dictionary id. */
function pickLocale(active) {
	return typeof active === "string" && active.toLowerCase().startsWith("zh") ? "zh" : "en";
}
/**
* Read one dotted key out of a dictionary.
* @param dictionary - the locale file.
* @param key - dotted path such as `bucket.decision`.
* @returns the string, or `undefined` when the path does not exist.
*/
function lookup(dictionary, key) {
	let cursor = dictionary;
	for (const segment of key.split(".")) {
		if (typeof cursor !== "object" || cursor === null) return void 0;
		cursor = cursor[segment];
	}
	return typeof cursor === "string" ? cursor : void 0;
}
/**
* Substitute `{name}` placeholders in one pass.
*
* A single pass matters: substituting parameter by parameter would re-scan text
* that a previous substitution just inserted, so a value containing `{b}` would
* be rewritten by the later `b` replacement — a result that depended on object
* key order. An unknown placeholder is left verbatim rather than replaced with
* `''`, so a missing parameter shows up in review instead of silently deleting
* copy.
*/
function formatMessage(template, params) {
	if (params === void 0) return template;
	return template.replace(/\{([^{}]+)\}/g, (match, name) => {
		if (!Object.prototype.hasOwnProperty.call(params, name)) return match;
		return String(params[name]);
	});
}
/**
* Build a translator for one active locale.
*
* A key missing from the active dictionary falls back to English, then to the
* key itself — the UI always renders something identifiable.
*/
function createTranslate(active) {
	const preferred = pickLocale(active);
	const primary = DICTIONARIES[preferred];
	const fallback = DICTIONARIES.en;
	return (key, params) => {
		return formatMessage(lookup(primary, key) ?? lookup(fallback, key) ?? key, params);
	};
}
/**
* Describe the "recent records" window without making the user read 168 hours.
* Whole days use the day form; smaller windows keep the hour form.
*/
function recentWindowHint(hours, translate) {
	if (hours >= 24 && hours % 24 === 0) return translate("bucket.recentHintDays", { days: hours / 24 });
	return translate("bucket.recentHint", { hours });
}
/** One hour in milliseconds (relative-time formatting). */
const HOUR_MS$1 = 36e5;
/**
* Format a timestamp as a short relative phrase.
*
* Negative or non-finite input (clock skew, unknown timestamp) is reported as
* "just now"/"unknown" rather than as a future date, because the board is a
* "what needs me now" surface, not a log viewer.
*
* @param now - current epoch milliseconds.
* @param then - the timestamp to describe.
* @param translate - active translator.
*/
function formatRelativeTime(now, then, translate) {
	if (!Number.isFinite(then) || then <= 0) return translate("time.unknown");
	const elapsed = now - then;
	if (elapsed < 6e4) return translate("time.justNow");
	if (elapsed < HOUR_MS$1) return translate("time.minutesAgo", { count: Math.floor(elapsed / 6e4) });
	if (elapsed < 24 * HOUR_MS$1) return translate("time.hoursAgo", { count: Math.floor(elapsed / HOUR_MS$1) });
	return translate("time.daysAgo", { count: Math.floor(elapsed / (24 * HOUR_MS$1)) });
}
// src/shared/types.ts
/**
* Types shared by the Host half, the Client half, and the unit tests.
*
* Nothing here imports a Harness package: the board's contract has to stay
* valid on both sides of the wire and in plain Node test runs.
* @module dsh-plugin-status-board/shared/types
*/
/** The three boards, in the fixed order they are rendered. */
const BUCKET_IDS = [
	"decision",
	"executing",
	"recent"
];
// src/shared/board.ts
/**
* The board's pure core: classification, ordering, capping and collapse state.
*
* Every function here is deterministic and free of I/O so the delivery
* contract (which board a Session lands in, in what order, and how many rows
* survive the cap) is covered by ordinary unit tests instead of a live Harness.
* @module dsh-plugin-status-board/shared/board
*/
/** Milliseconds in one hour; kept local so the arithmetic is self-documenting. */
const HOUR_MS = 36e5;
/**
* Clamp a configured number into an inclusive integer range.
*
* `buildBoard` is a public function and the Client's config can arrive from an
* older Host build, so the bound is enforced here as well as in
* `resolveConfig`; a caller that bypasses the resolver must not be able to
* request an unbounded window.
*/
function clampToRange(value, min, max, fallback) {
	if (!Number.isFinite(value)) return fallback;
	return Math.min(max, Math.max(min, Math.trunc(value)));
}
/**
* Classify one Session.
*
* Precedence is intentional and ordered:
* 1. `awaitingDecision` wins outright — a Session that cannot proceed without
*    the user is not "in progress" in any useful sense.
* 2. `running` next — the Agent is doing work.
* 3. everything else is a record.
*
* @param signal - the Session's reduced state.
* @returns the board it belongs to.
*/
function classifySession(signal) {
	if (signal.awaitingDecision) return "decision";
	if (signal.running) return "executing";
	return "recent";
}
/**
* Newest first, ties broken by id so the order is stable across snapshots
* (two Sessions touched in the same millisecond must not swap places on every
* render).
*/
function compareByRecency(left, right) {
	if (left.lastActivityAt !== right.lastActivityAt) return right.lastActivityAt - left.lastActivityAt;
	return left.id < right.id ? -1 : left.id > right.id ? 1 : 0;
}
/**
* Whether a Session falls inside the "recent records" window.
*
* An unknown timestamp (`0`, or any non-finite value) is treated as recent:
* hiding a Session because its timestamp is missing would be a silent data
* loss for the user.
*/
function isWithinWindow(signal, now, windowHours) {
	const stamp = signal.lastActivityAt;
	if (!Number.isFinite(stamp) || stamp <= 0) return true;
	return now - stamp <= windowHours * HOUR_MS;
}
/** Reduce a signal to the row shape the view renders. */
function toEntry(signal) {
	return {
		id: signal.id,
		title: signal.title,
		workspacePath: signal.workspacePath,
		lastActivityAt: signal.lastActivityAt,
		...signal.questions === void 0 || signal.questions.length === 0 ? {} : { questions: signal.questions }
	};
}
/**
* Build one board.
*
* @param id - which board.
* @param entries - already ordered rows.
* @param truncated - rows the cap hid.
*/
function bucket(id, entries, truncated = 0) {
	return {
		id,
		entries,
		truncated
	};
}
/**
* Turn Session signals into the three boards.
*
* @param signals - every Session the caller can see.
* @param config - resolved plugin configuration.
* @param now - clock injection point (epoch ms); defaults to `Date.now()`.
* @returns a snapshot whose three boards are always present.
*/
function buildBoard(signals, config, now = Date.now()) {
	const buckets = {
		decision: [],
		executing: [],
		recent: []
	};
	for (const signal of signals) buckets[classifySession(signal)].push(signal);
	const windowHours = clampToRange(config.recentWindowHours, 1, 720, 168);
	const maxRecent = clampToRange(config.maxRecent, 1, 200, 20);
	const decision = [...buckets.decision].sort(compareByRecency).map(toEntry);
	const executing = [...buckets.executing].sort(compareByRecency).map(toEntry);
	const recentAll = [...buckets.recent].filter((signal) => isWithinWindow(signal, now, windowHours)).sort(compareByRecency).map(toEntry);
	const recent = recentAll.slice(0, maxRecent);
	const truncated = recentAll.length - recent.length;
	const orders = {
		decision: bucket("decision", decision),
		executing: bucket("executing", executing),
		recent: bucket("recent", recent, truncated)
	};
	return {
		generatedAt: now,
		windowHours,
		buckets: BUCKET_IDS.map((id) => orders[id]),
		counts: {
			decision: decision.length,
			executing: executing.length,
			recent: recent.length
		}
	};
}
/** Total number of rows currently visible across every board. */
function totalRows(snapshot) {
	return snapshot.buckets.reduce((sum, board) => sum + board.entries.length, 0);
}
/** Resolve the configured initial collapse mode into a concrete state. */
function resolveCollapse(mode) {
	const collapsed = mode === "all";
	return {
		decision: collapsed || mode === "decision",
		executing: collapsed || mode === "executing",
		recent: collapsed || mode === "recent"
	};
}
/** Flip one board's collapse state, returning a new immutable state. */
function toggleCollapse(state, id) {
	return {
		...state,
		[id]: !state[id]
	};
}
/** Whether `id` is collapsed in `state`. */
function isCollapsed(state, id) {
	return state[id];
}
/**
* The accessible label the toggle button announces: it names the board, the
* resulting action, and the row count, so a screen-reader user does not need
* the visual badge.
*/
function bucketToggleLabel(translate, name, collapsed, count) {
	return translate(collapsed ? "bucket.expand" : "bucket.collapse", {
		name,
		count
	});
}
// src/client/QuestionCard.tsx
/**
* The floating board's inline question card (L2).
*
* Scope is deliberately narrow: the card answers questions whose projection
* state is `continued` through `remote.userQuestions.answer`. A question whose
* foreground wait is still `open` is owned by the shipped user-questions card
* (its claim + waterfall), so this card shows the question read-only and offers
* "open session" instead of duplicating that state machine.
*
* All questions of one `ask_user_question` call are rendered together and
* submitted as one batch, because the Host accepts exactly one answer per
* question of the call.
* @module dsh-plugin-status-board/client/QuestionCard
*/
/** Build the initial (blank) draft for one call. */
function initialDraft(call) {
	const draft = {};
	for (const question of call.questions) draft[question.id] = {
		selected: [],
		custom: ""
	};
	return draft;
}
/** Read one question's draft, falling back to a blank one. */
function draftOf(draft, id) {
	return draft[id] ?? {
		selected: [],
		custom: ""
	};
}
/** Build the answer batch from the current drafts. */
function answerBatch(call, draft) {
	return { answers: call.questions.map((question) => {
		const current = draftOf(draft, question.id);
		const custom = current.custom.trim();
		const selected = custom.length > 0 && question.multiSelect !== true ? [] : current.selected;
		return {
			id: question.id,
			selected,
			...custom.length === 0 ? {} : { custom }
		};
	}) };
}
/** One `ask_user_question` call: its questions, options, draft and submit state. */
function QuestionCall({ call, sessionId, translate, onOpenSession, answerQuestion }) {
	const [draft, setDraft] = (0, react.useState)(() => initialDraft(call));
	const [submitting, setSubmitting] = (0, react.useState)(false);
	const [sent, setSent] = (0, react.useState)(false);
	const [error, setError] = (0, react.useState)(null);
	const canAnswer = call.state === "continued" && answerQuestion !== void 0;
	const disabled = !canAnswer || submitting;
	const choose = (question, label) => {
		setDraft((current) => {
			const previous = draftOf(current, question.id);
			const selected = question.multiSelect === true ? previous.selected.includes(label) ? previous.selected.filter((item) => item !== label) : [...previous.selected, label] : previous.selected.includes(label) ? [] : [label];
			return {
				...current,
				[question.id]: {
					selected,
					custom: question.multiSelect === true ? previous.custom : ""
				}
			};
		});
	};
	const setCustom = (question, custom) => {
		setDraft((current) => {
			const previous = draftOf(current, question.id);
			return {
				...current,
				[question.id]: {
					selected: question.multiSelect === true ? previous.selected : [],
					custom
				}
			};
		});
	};
	const submit = () => {
		if (!canAnswer || answerQuestion === void 0 || submitting) return;
		setSubmitting(true);
		setError(null);
		setSent(false);
		answerQuestion(sessionId, call.callId, answerBatch(call, draft)).then(() => {
			setSent(true);
		}).catch((cause) => {
			setError(cause instanceof Error ? cause.message : String(cause));
		}).finally(() => {
			setSubmitting(false);
		});
	};
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
		className: "status-board__qcall",
		"data-state": call.state,
		role: "group",
		"aria-label": translate("question.label"),
		children: [
			call.questions.map((question, index) => {
				const current = draftOf(draft, question.id);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", {
					className: "status-board__q",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("legend", {
							className: "status-board__q-title",
							children: question.header ?? question.question
						}),
						question.header !== void 0 && question.header !== question.question ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "status-board__q-text",
							children: question.question
						}) : null,
						question.detail !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
							className: "status-board__q-detail",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: translate("question.detail") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: question.detail })]
						}) : null,
						question.options !== void 0 && question.options.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "status-board__q-options",
							role: "group",
							"aria-label": question.question,
							children: question.options.map((option, optionIndex) => {
								const selected = current.selected.includes(option.label);
								return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "status-board__q-option",
									"data-selected": selected,
									"aria-pressed": selected,
									disabled,
									title: option.description,
									onClick: () => choose(question, option.label),
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "status-board__q-option-mark",
										"data-selected": selected,
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "status-board__q-option-copy",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "status-board__q-option-label",
											children: option.label
										}), option.description === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "status-board__q-option-desc",
											children: option.description
										})]
									})]
								}, `${question.id}-${optionIndex}`);
							})
						}) : null,
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: "status-board__q-custom",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "status-board__q-custom-label",
								children: translate("question.custom")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: "status-board__q-input",
								type: "text",
								value: current.custom,
								disabled,
								onChange: (event) => setCustom(question, event.target.value)
							})]
						}),
						index === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "status-board__q-hint",
							children: translate("question.skipHint")
						}) : null
					]
				}, question.id);
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "status-board__q-footer",
				children: [canAnswer ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					className: "status-board__q-submit",
					type: "button",
					disabled: submitting || sent,
					onClick: submit,
					children: submitting ? translate("question.submitting") : translate("question.submit")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "status-board__q-note",
					children: call.state === "open" ? translate("question.openNotice") : translate("question.unavailable")
				}), onOpenSession === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					className: "status-board__q-open",
					type: "button",
					onClick: () => onOpenSession(sessionId),
					children: translate("question.openSession")
				})]
			}),
			error === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "status-board__q-error",
				role: "alert",
				children: translate("question.error", { message: error })
			}),
			sent ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "status-board__q-sent",
				role: "status",
				children: translate("question.sent")
			}) : null
		]
	});
}
/**
* The inline card for one decision row.
*
* @param props - the row, its active calls, and the answer/navigation seams.
*/
function QuestionCard({ entry, translate, onOpenSession, answerQuestion }) {
	const calls = entry.questions ?? [];
	if (calls.length === 0) return null;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: "status-board__qcard",
		children: calls.map((call) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(QuestionCall, {
			call,
			sessionId: entry.id,
			translate,
			onOpenSession,
			answerQuestion
		}, call.callId))
	});
}
// src/client/StatusMark.tsx
/**
* One decorative status marker.
*
* `unopened` adds the platform's completion reminder as a corner dot rather than
* changing the marker's own shape: the two facts are independent (a session can be
* waiting on the user *and* have finished a run they have not looked at), so
* replacing one with the other would lose information.
*
* @param props - the board it represents, its visual weight, and the reminder flag.
*/
function StatusMark({ bucket, variant, empty = false, unopened = false }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
		className: "status-board-status",
		"data-bucket": bucket,
		"data-variant": variant,
		"data-empty": empty,
		"data-unopened": unopened,
		"aria-hidden": "true"
	});
}
// src/shared/route.ts
/**
* The one path both halves must agree on for the configuration hand-off.
*
* It lives in its own module so importing the constant never drags a
* Host-only or browser-only module into the other half's bundle.
* @module dsh-plugin-status-board/shared/route
*/
/**
* Exact HTTP path that serves the resolved configuration as JSON.
*
* The Host half registers it on the web server; the Client half fetches it once
* per page load and falls back to {@link CONFIG_DEFAULTS} when the request
* fails (a non-web profile, a restart mid-load, or an installed-but-disabled
* Host half). The payload is non-sensitive: four numeric/boolean knobs.
*/
const STATUS_BOARD_CONFIG_PATH = "/status-board/config";
/**
* Exact HTTP path that asks the Host half to raise the DSH Desktop window.
*
* Only the Client half running inside the Desktop shell (`dsh-app:`) calls it,
* after a system-notification click. The route answers `POST` with
* `content-type: application/json`; the JSON media type makes a cross-site
* form or `no-cors` post unable to reach it, and a cross-origin JSON post
* needs a preflight this handler never approves.
*/
const STATUS_BOARD_FOCUS_PATH = "/status-board/focus";
// src/client/notifications.ts
const PREFERENCE_KEY = "dsh-plugin-status-board.notifications.v1";
const WINDOWS_TOAST_TAG_LIMIT = 64;
const UNKEYED_DECISION_REPLAY_MS = 2e3;
const DEFAULTS = {
	decision: true,
	completed: true,
	decisionSound: true,
	completedSound: true,
	badge: true,
	returnOnActivate: true
};
/** Upper bound on retained notification objects; tags make this per session. */
const LIVE_NOTICE_LIMIT = 32;
/** Where the last delivered notification click is remembered, for support. */
const ACTIVITY_KEY = "dsh-plugin-status-board.notice-activity.v1";
/**
* Record that a notification click reached the page.
*
* A click that never arrives and a click that fails look identical from the
* outside — the window opens, the session stays put. This marker is what tells
* them apart afterwards: the settings page shows it, so "clicking does nothing"
* can be answered with evidence instead of another guess. Diagnostics must never
* break the click, so every failure here is swallowed.
*
* @param failure - the throw that stopped the switch, or `undefined` on success.
* @param at - click timestamp, injectable for tests.
*/
function recordNoticeActivity(failure, at = Date.now()) {
	try {
		const value = {
			at,
			ok: failure === void 0,
			...failure === void 0 ? {} : { error: failure instanceof Error ? failure.message : String(failure) }
		};
		globalThis.localStorage?.setItem(ACTIVITY_KEY, JSON.stringify(value));
	} catch {}
}
/** Read the last recorded click, or `undefined` when none was ever observed. */
function readNoticeActivity() {
	try {
		const raw = globalThis.localStorage?.getItem(ACTIVITY_KEY);
		if (typeof raw !== "string") return void 0;
		const parsed = JSON.parse(raw);
		if (parsed === null || typeof parsed.at !== "number") return void 0;
		return {
			at: parsed.at,
			ok: parsed.ok === true,
			...typeof parsed.error === "string" ? { error: parsed.error } : {}
		};
	} catch {
		return;
	}
}
function createNotificationPreferences(storage) {
	const listeners = /* @__PURE__ */ new Set();
	let value = DEFAULTS;
	try {
		const saved = JSON.parse(storage?.getItem(PREFERENCE_KEY) ?? "null");
		if (saved !== null) value = {
			decision: saved.decision !== false,
			completed: saved.completed !== false,
			decisionSound: saved.decisionSound !== false,
			completedSound: saved.completedSound !== false,
			badge: saved.badge !== false,
			returnOnActivate: saved.returnOnActivate !== false
		};
	} catch {}
	return {
		getSnapshot: () => value,
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		set(key, enabled) {
			if (value[key] === enabled) return;
			value = {
				...value,
				[key]: enabled
			};
			try {
				storage?.setItem(PREFERENCE_KEY, JSON.stringify(value));
			} catch {}
			for (const listener of listeners) listener();
		}
	};
}
/** One notice per new decision episode or committed successful turn. */
function createNoticeTracker(now = Date.now) {
	const seen = /* @__PURE__ */ new Map();
	let initialized = false;
	return (sessions) => {
		if (sessions === void 0) return [];
		const notices = [];
		const observedAt = now();
		for (const session of sessions) {
			const last = seen.get(session.id);
			const keys = session.decisionKeys ?? [];
			const decisionKeys = last?.decisionKeys ?? /* @__PURE__ */ new Set();
			const sequence = session.completedTurn;
			const newCompletion = typeof sequence === "number" && sequence > (last?.completionSeq ?? -1);
			const newDecision = session.awaitingDecision && last?.awaitingDecision !== true && (keys.length > 0 ? keys.some((key) => !decisionKeys.has(key)) : last?.decisionClearedAt === void 0 || observedAt - last.decisionClearedAt >= UNKEYED_DECISION_REPLAY_MS);
			if (initialized) {
				if (newDecision) notices.push({
					kind: "decision",
					session
				});
				else if (!session.awaitingDecision && last?.hasCompletionBaseline && newCompletion) notices.push({
					kind: "completed",
					session
				});
			}
			for (const key of keys) decisionKeys.add(key);
			seen.set(session.id, {
				awaitingDecision: session.awaitingDecision,
				decisionKeys,
				decisionClearedAt: !session.awaitingDecision && last?.awaitingDecision === true ? observedAt : last?.decisionClearedAt,
				hasCompletionBaseline: last?.hasCompletionBaseline === true || session.running || session.completedTurn !== void 0,
				completionSeq: newCompletion ? sequence : last?.completionSeq
			});
		}
		initialized = true;
		return notices;
	};
}
function isDshInBackground() {
	return typeof document !== "undefined" && (document.visibilityState === "hidden" || !document.hasFocus());
}
/** Whether this page runs inside the DSH Desktop shell (`dsh-app://app`). */
function isDesktopApp(location = typeof window === "undefined" ? void 0 : window.location) {
	return location?.protocol === "dsh-app:";
}
/**
* Ask the Host half to raise the DSH Desktop window.
*
* A click on a system notification is delivered to the page, but an Electron
* renderer cannot activate its own window: `window.focus()` only asks the
* browser, and Windows' foreground lock ignores it. The Host half knows the
* Desktop shell's process and has a way to raise it (see `window-focus.ts`), so
* the click pings that route first and opens the session either way.
*
* Web pages skip the request entirely: the browser puts the tab in front on its
* own, and there is no Host-side window to raise.
*
* Best-effort by contract: a failed request never blocks navigation.
*
* @param fetchImpl - the page's `fetch`.
* @param location - the page location, injected by tests.
*/
function requestDesktopFocus(fetchImpl = typeof globalThis === "undefined" ? void 0 : globalThis.fetch, location = typeof window === "undefined" ? void 0 : window.location) {
	if (!isDesktopApp(location) || typeof fetchImpl !== "function") return;
	try {
		fetchImpl(STATUS_BOARD_FOCUS_PATH, {
			method: "POST",
			headers: { "content-type": "application/json" },
			credentials: "same-origin"
		})?.catch?.(() => {});
	} catch {}
}
function getNotificationPermission() {
	return typeof Notification === "undefined" ? "unavailable" : Notification.permission;
}
function canShowNotification() {
	return getNotificationPermission() === "granted";
}
/**
* Report a failed notification action.
*
* These run inside a `click` handler the platform dispatches, so an exception
* would otherwise vanish: the user sees the window come forward and the session
* stay put, and nothing explains it. The prefix matches the locale loader's so
* both are greppable in the console.
*/
function reportNoticeFailure(action, error) {
	console.warn(`[dsh-plugin-status-board] notification ${action} failed:`, error);
}
/** Shown notification objects, so their `click` handler outlives this call. */
const liveNotices = /* @__PURE__ */ new Map();
let untaggedNotices = 0;
/**
* Retain one shown notification.
*
* A `Notification` left without a reference can be collected while its toast is
* still on screen, and the `click` listener goes with it — the exact shape of a
* "clicking does nothing" report. Entries are bounded because a platform may
* keep a dismissed toast in its center without ever firing `close`.
*
* @returns a disposer that forgets this notification.
*/
function retainNotice(key, notice) {
	liveNotices.set(key, notice);
	const forget = () => {
		if (liveNotices.get(key) === notice) liveNotices.delete(key);
	};
	if (liveNotices.size > LIVE_NOTICE_LIMIT) {
		const oldest = liveNotices.keys().next();
		if (oldest.done !== true) liveNotices.delete(oldest.value);
	}
	return forget;
}
function showNotification(title, options, open) {
	if (!canShowNotification()) return false;
	try {
		const notice = new Notification(title, options);
		untaggedNotices += 1;
		const forget = retainNotice(typeof options.tag === "string" && options.tag.length > 0 ? options.tag : `#${untaggedNotices}`, notice);
		notice.onclose = forget;
		if (open !== void 0) notice.onclick = () => {
			let failure;
			try {
				open();
			} catch (error) {
				failure = error;
			}
			recordNoticeActivity(failure);
			try {
				window.focus();
			} catch {}
			try {
				notice.close();
			} catch {}
			forget();
			if (failure !== void 0) reportNoticeFailure("click", failure);
		};
		return true;
	} catch {
		return false;
	}
}
function notificationTag(sessionId) {
	const location = typeof window === "undefined" ? void 0 : window.location;
	const origin = location?.protocol === "dsh-app:" ? `dsh-app://${location.host}` : location?.origin ?? "";
	const budget = WINDOWS_TOAST_TAG_LIMIT - origin.length - 3;
	const tag = `dsh-status-board:${sessionId}`;
	if (tag.length <= budget) return tag;
	let hash = 14695981039346656037n;
	for (let i = 0; i < tag.length; i++) hash = BigInt.asUintN(64, (hash ^ BigInt(tag.charCodeAt(i))) * 1099511628211n);
	const suffix = `~${hash.toString(36).padStart(13, "0")}`;
	if (suffix.length > budget) return void 0;
	return tag.slice(0, budget - suffix.length).replace(/[\uD800-\uDBFF]$/u, "") + suffix;
}
function watchSessionNotifications(store, preferences, openSession, isReplyViewHidden = isDshInBackground, raiseWindow = requestDesktopFocus, desktop = isDesktopApp()) {
	const track = createNoticeTracker();
	let active = true;
	let pending;
	/**
	* Open a session without letting a throw escape the platform's event
	* dispatch. DSH throws `sessions.retain: unknown session` for a session that
	* disappeared between the toast and the click; that must stay visible in the
	* console instead of reading as "the click did nothing".
	*/
	const openQuietly = (sessionId) => {
		try {
			openSession(sessionId);
		} catch (error) {
			reportNoticeFailure("session open", error);
		}
	};
	const raiseQuietly = () => {
		try {
			raiseWindow();
		} catch (error) {
			reportNoticeFailure("window raise", error);
		}
	};
	let claiming;
	const releaseClaim = () => {
		if (claiming !== void 0) {
			clearTimeout(claiming);
			claiming = void 0;
		}
	};
	/**
	* Any input in the page means the user is here and working, so the notice
	* loses its claim — otherwise coming back to continue in another session and
	* leaving again would switch the conversation on the next activation.
	*/
	const onInput = () => {
		releaseClaim();
		pending = void 0;
	};
	const activate = () => {
		if (!active) return;
		const notice = pending;
		if (notice === void 0) return;
		if (claiming !== void 0) return;
		if (!preferences.getSnapshot().returnOnActivate) {
			pending = void 0;
			return;
		}
		if (Date.now() - notice.shownAt > 3e4) {
			pending = void 0;
			return;
		}
		claiming = setTimeout(() => {
			claiming = void 0;
			if (!active || pending !== notice) return;
			pending = void 0;
			openQuietly(notice.sessionId);
		}, 350);
	};
	const onVisibilityChange = () => {
		if (typeof document === "undefined" || document.visibilityState !== "visible") return;
		activate();
	};
	const listening = desktop && typeof window !== "undefined" && typeof document !== "undefined";
	if (listening) {
		window.addEventListener("focus", activate);
		document.addEventListener("visibilitychange", onVisibilityChange);
		window.addEventListener("pointerdown", onInput);
		window.addEventListener("keydown", onInput);
		window.addEventListener("keyup", onInput);
		window.addEventListener("wheel", onInput);
	}
	const observe = () => {
		const { status, sessions, locale } = store.getSnapshot();
		const notices = track(status === "ready" ? sessions : void 0);
		if (notices.length === 0) return;
		const replyViewHidden = isReplyViewHidden();
		const enabled = preferences.getSnapshot();
		const t = createTranslate(locale);
		for (const { kind, session } of notices) {
			if (!enabled[kind]) continue;
			if (!replyViewHidden && session.retainedByMainView !== false) continue;
			const sound = kind === "decision" ? enabled.decisionSound : enabled.completedSound;
			const tag = notificationTag(session.id);
			if (showNotification(t(`notification.${kind}`), {
				body: session.title,
				...tag === void 0 ? {} : { tag },
				silent: !sound
			}, () => {
				if (!active) throw new Error("the page reloaded while this notification was on screen");
				pending = void 0;
				try {
					openSession(session.id);
				} finally {
					raiseQuietly();
				}
			}) && desktop) pending = {
				sessionId: session.id,
				shownAt: Date.now()
			};
		}
	};
	const unsubscribe = store.subscribe(observe);
	observe();
	return () => {
		active = false;
		pending = void 0;
		releaseClaim();
		unsubscribe();
		if (listening) {
			window.removeEventListener("focus", activate);
			document.removeEventListener("visibilitychange", onVisibilityChange);
			window.removeEventListener("pointerdown", onInput);
			window.removeEventListener("keydown", onInput);
			window.removeEventListener("keyup", onInput);
			window.removeEventListener("wheel", onInput);
		}
	};
}
function supportsAppBadge() {
	return typeof navigator !== "undefined" && typeof window !== "undefined" && typeof navigator.setAppBadge === "function" && typeof navigator.clearAppBadge === "function" && window.location.protocol !== "dsh-app:" && typeof window.matchMedia === "function" && window.matchMedia("(display-mode: standalone), (display-mode: window-controls-overlay)").matches;
}
/** A web app badge is only available on supported, installed app surfaces. */
function writeAppBadge(count) {
	if (!supportsAppBadge()) return;
	try {
		(count === 0 ? navigator.clearAppBadge() : navigator.setAppBadge(count)).catch(() => {});
	} catch {}
}
// src/client/completion-unread.ts
/**
* "Completed but not yet looked at" — the platform's own reminder state.
*
* The Harness does not put read state on a session. What it does expose is a
* client-side status map, published to every slot as `useSessionStatus`. The
* shell also retains its current conversation when the user switches views or
* moves the window to the background. Remember successful completions in
* that session until the reply view is visible again or the session reruns.
*
* @module dsh-plugin-status-board/client/completion-unread
*/
/** What every consumer sees when the composition does not provide the hook. */
const EMPTY = /* @__PURE__ */ new Map();
const EMPTY_IDS = /* @__PURE__ */ new Set();
const MAIN_SLOT = "[data-slot=\"main\"]";
const CONVERSATION_TABLIST = "[data-conversation-tabs]";
const MAIN_REPLY_TAB = `${MAIN_SLOT} ${CONVERSATION_TABLIST} [role="tab"]`;
function affectsConversationTabs(record) {
	if (!(record.target instanceof Element) || record.target.closest(MAIN_SLOT) === null) return false;
	if (record.type === "attributes") return record.target.closest(CONVERSATION_TABLIST) !== null;
	return [...record.addedNodes, ...record.removedNodes].some((node) => node instanceof Element && (node.matches(CONVERSATION_TABLIST) || node.querySelector(CONVERSATION_TABLIST) !== null));
}
/** Track successful completions in the retained conversation while its reply view is hidden. */
function createHiddenCompletionSource(store) {
	const listeners = /* @__PURE__ */ new Set();
	const track = createNoticeTracker();
	const unreadBySession = /* @__PURE__ */ new Map();
	let panel;
	let unread = EMPTY_IDS;
	function isReplyViewHidden() {
		if (isDshInBackground() || typeof panel?.getSnapshot().activePanelId === "string") return true;
		return (typeof document === "undefined" ? null : document.querySelector(MAIN_REPLY_TAB))?.getAttribute("aria-selected") === "false";
	}
	function publish(next) {
		if (unread.size === next.size && [...next].every((id) => unread.has(id))) return;
		unread = next;
		for (const listener of listeners) listener();
	}
	function observe() {
		const { status, sessions } = store.getSnapshot();
		if (status !== "ready") return;
		const hidden = isReplyViewHidden();
		for (const session of sessions) {
			const waitingForIdle = unreadBySession.get(session.id);
			if (waitingForIdle === void 0) continue;
			if (!hidden && session.retainedByMainView || session.running && !waitingForIdle) unreadBySession.delete(session.id);
			else if (waitingForIdle && !session.running) unreadBySession.set(session.id, false);
		}
		const notices = track(sessions);
		if (hidden) {
			for (const { kind, session } of notices) if (kind === "completed" && session.retainedByMainView) unreadBySession.set(session.id, session.running);
		}
		publish(new Set(unreadBySession.keys()));
	}
	return {
		source: {
			getSnapshot: () => unread,
			subscribe(listener) {
				listeners.add(listener);
				return () => {
					listeners.delete(listener);
				};
			}
		},
		isReplyViewHidden,
		start() {
			const doc = typeof document === "undefined" ? void 0 : document;
			const win = doc?.defaultView;
			const offStore = store.subscribe(observe);
			doc?.addEventListener("visibilitychange", observe);
			win?.addEventListener("blur", observe);
			win?.addEventListener("focus", observe);
			const tabObserver = typeof MutationObserver !== "undefined" && doc?.body ? new MutationObserver((records) => {
				if (records.some(affectsConversationTabs)) observe();
			}) : void 0;
			if (tabObserver !== void 0 && doc?.body) tabObserver.observe(doc.body, {
				childList: true,
				subtree: true,
				attributeFilter: ["aria-selected"]
			});
			observe();
			return () => {
				offStore();
				tabObserver?.disconnect();
				doc?.removeEventListener("visibilitychange", observe);
				win?.removeEventListener("blur", observe);
				win?.removeEventListener("focus", observe);
				unreadBySession.clear();
				publish(EMPTY_IDS);
			};
		},
		connectPanel(current) {
			panel = current;
			const offPanel = current.subscribe(observe);
			observe();
			return () => {
				offPanel();
				if (panel === current) panel = void 0;
			};
		}
	};
}
/** Stand-in used when the hook is absent, so the call site stays unconditional. */
const useNoStatus = () => EMPTY;
const noHiddenCompletion = {
	getSnapshot: () => EMPTY_IDS,
	subscribe: () => () => {}
};
/**
* Read the platform status map, tolerating its absence.
*
* The hook is optional — a test renderer, an older shell, or a different slot may
* not provide it — but it cannot be called conditionally without breaking the
* Rules of Hooks. Calling a constant-returning stand-in keeps the call count at
* exactly one in every render.
*
* @param useSessionStatus - the hook handed down by the slot, when present.
* @param hiddenCompletion - completions observed while the reply view was hidden.
*/
function useSessionStatusMap(useSessionStatus, hiddenCompletion = noHiddenCompletion) {
	const statuses = (useSessionStatus ?? useNoStatus)((map) => map);
	const hidden = (0, react.useSyncExternalStore)(hiddenCompletion.subscribe, hiddenCompletion.getSnapshot, hiddenCompletion.getSnapshot);
	return (0, react.useMemo)(() => {
		if (hidden.size === 0) return statuses;
		const merged = new Map(statuses);
		for (const id of hidden) merged.set(id, {
			...statuses.get(id),
			completionUnread: true
		});
		return merged;
	}, [hidden, statuses]);
}
/**
* The map, made available to rows without threading a prop through every layer.
*
* The tree and the panel are separate React roots, so each provides its own
* value; rows read it here rather than taking another parameter.
*/
const UnreadStatusContext = (0, react.createContext)(EMPTY);
/** Read the status map published by the nearest provider. */
function useUnreadStatuses() {
	return (0, react.useContext)(UnreadStatusContext);
}
/** Whether one session is finished-but-unopened. */
function isCompletionUnread(statuses, sessionId) {
	return statuses.get(sessionId)?.completionUnread === true;
}
/**
* How many of `entries` are finished-but-unopened.
*
* Counted from the rows actually on screen rather than from the map: the map also
* contains sessions this board does not show (filtered out, collapsed away, or
* belonging to another workspace), and a header that counts rows it does not list
* is a small lie that users notice.
*/
function countCompletionUnread(statuses, entries) {
	let count = 0;
	for (const entry of entries) if (isCompletionUnread(statuses, entry.id)) count += 1;
	return count;
}
// src/client/styles.ts
/**
* Board styles.
*
* Visual language borrowed from the Harness chrome rather than invented: 12–13px
* type, 6–8px radii, flat surfaces, one accent per state. The board is a
* *popover*, so it carries a raised surface and a shadow; the rows inside it are
* flush lists, not cards.
*
* State colour is the only colour in the file and it always comes from a theme
* token (`--dsw-alias-*`), so light/dark switching is automatic. Tints are
* derived with `color-mix` instead of hardcoded rgba, which keeps the
* token-only rule testable.
*
* Token NAMES are not evidence of what they paint. Read out of the shipped
* theme: `brand-primary` is `#0f1115` (near-black, not an accent) and
* `state-idle-primary` is `#d4d4d4` (invisible on a white sidebar), so keying
* the three boards off them produced a black dot, a second black dot and a dot
* that was not there. The accents used are the ones that actually resolve to
* three distinguishable states in both themes: `state-warn-label` (amber),
* `state-business-primary` (the product blue) and `label-tertiary` (grey).
* Verify a token's resolved value before depending on its meaning.
*
* The CSS is a string rendered inside the component on purpose: the `<style>`
* element unmounts with it, so no global stylesheet can outlive the plugin (the
* Harness exposes no `ctx.styles` service to a static bundle).
* @module dsh-plugin-status-board/client/styles
*/
/** CSS injected by the board component. */
const PANEL_CSS = String.raw`
/* ── Surface ─────────────────────────────────────────────────────────────── */

.status-board {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  min-height: 0;
  height: 100%;
  padding: 10px 10px 12px;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-1);
  font-family: system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 13px;
  line-height: 1.45;
}

.status-board__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 2px 4px 8px;
}

.status-board__title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: var(--dsw-alias-label-primary);
}

.status-board__total {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* ── Filter ──────────────────────────────────────────────────────────────── */

.status-board__filter {
  box-sizing: border-box;
  width: 100%;
  min-height: 32px;
  margin: 0 0 10px;
  padding: 7px 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  transition: border-color 120ms ease, background 120ms ease;
}

.status-board__filter::placeholder {
  color: var(--dsw-alias-label-secondary);
}

.status-board__filter:hover {
  border-color: var(--dsw-alias-border-l2);
}

.status-board__filter:focus-visible {
  outline: none;
  border-color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent);
}

/* ── Scroll body ─────────────────────────────────────────────────────────── */

.status-board__scroll {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
}

.status-board__alert {
  margin: 0 2px 8px;
  padding: 7px 9px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent);
  border-radius: 7px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);
  color: var(--dsw-alias-state-error-primary);
  font-size: 11.5px;
}

/* ── Section ────────────────────────────────────────────────────────────── */

/* Which token means what is resolved from the shipped theme, not assumed: see
   the module doc above for the two names that mislead (brand-primary paints
   near-black; state-idle-primary is a grey that vanishes on a white sidebar).
   The accents below are the ones that read as three distinct states in both
   themes — amber for a decision, the product blue for work in flight, mid-grey
   for history. */
.status-board__card + .status-board__card {
  padding-top: 12px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}

.status-board__heading {
  margin: 0;
  font-size: inherit;
  font-weight: inherit;
  /* Sticky: with a long board the section you scrolled past should still say
     what the rows under it mean. */
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--dsw-alias-bg-layer-1);
}

.status-board__toggle {
  display: flex;
  gap: 7px;
  align-items: center;
  width: 100%;
  min-height: 30px;
  padding: 3px 6px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.status-board__toggle:hover {
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
}

.status-board__toggle:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}

.status-board__chevron {
  flex: 0 0 auto;
  opacity: 0.65;
  transition: transform 140ms cubic-bezier(0.4, 0, 0.2, 1);
}

.status-board__chevron[data-collapsed="true"] {
  transform: rotate(-90deg);
}

.status-board__name {
  display: flex;
  flex: 0 1 auto;
  gap: 5px;
  align-items: center;
  min-width: 0;
  overflow: hidden;
}

.status-board__name-text {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  font-size: 12.5px;
  font-weight: 650;
  letter-spacing: 0;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Small header count. It carries no colour of its own — the reference keeps
   every tally in the text colour, so the numbers read as data rather than as
   three competing statuses. Only the decision board tints its tally, because
   that is the one number the user has to act on. */
.status-board__count {
  flex: 0 0 auto;
  color: var(--dsw-alias-label-primary);
  font-size: 11.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

/* How many of the listed rows are finished-but-unopened. Not a filled chip on
   purpose: this count is secondary to the board's own total, so it reads as a suffix
   and must not compete with the decision tally, which is the number to act on. */
.status-board__count-unopened {
  margin-left: 4px;
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-state-success-primary);
}

.status-board__count-unopened::before {
  content: "\00b7";
  margin-right: 4px;
  color: var(--dsw-alias-label-tertiary);
}

.status-board__card[data-bucket="decision"][data-count-empty="false"] .status-board__count {
  color: var(--dsw-alias-state-warn-primary);
}

/* ── Rows ────────────────────────────────────────────────────────────────── */

.status-board__rows {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 1px 0 0;
  /* Indent to the section label's text edge, not to its chevron: the rows read
     as the section's content. */
  padding: 0 0 2px 18px;
  list-style: none;
}

.status-board__row {
  display: flex;
  align-items: center;
  gap: 7px;
  box-sizing: border-box;
  width: 100%;
  min-height: 30px;
  padding: 5px 7px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
  transition: background 100ms ease;
}

/* Only an actual button advertises itself as clickable. */
button.status-board__row {
  cursor: pointer;
}

button.status-board__row:hover {
  background: var(--dsw-alias-bg-layer-2);
}

button.status-board__row:active {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}

.status-board__row:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}

.status-board__row-title {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  font-size: 12.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-board__row-meta {
  flex: 0 0 auto;
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* ── Messages ────────────────────────────────────────────────────────────── */

.status-board__empty {
  margin: 0;
  padding: 3px 6px 4px 18px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
}

.status-board__truncated {
  margin: 0;
  padding: 2px 6px 2px 16px;
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
}

/* ── Sidebar-nav entry ───────────────────────────────────────────────────── */

/* The framework draws the nav row and its label; this component only fills the
   row's icon cell. It must therefore look like a shipped nav icon: no border,
   no background of its own, colour inherited from the row so hover/selected
   states keep working. */
.status-board__nav-glyph {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1px;
  color: inherit;
  line-height: 0;
}

.status-board__nav-glyph[data-open="true"] {
  /* The product blue, not brand-primary: in this theme brand-primary resolves
     to near-black, which would leave an "active" row indistinguishable. */
  color: var(--dsw-alias-state-business-primary);
}

/* ── Floating board ──────────────────────────────────────────────────────── */

.status-board__overlay {
  display: flex;
  flex-direction: column;
  width: 304px;
  /* The panel is the only part of this entry that takes pointer events: the
     container spans the frame so the panel can be placed anywhere in it, and a
     container that accepted clicks would make the whole app unclickable. */
  pointer-events: auto;
  /* Bounded, not stretched: the panel is as tall as its content until the list
     grows past the viewport. */
  max-height: calc(100vh - 96px);
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  /* Opaque on purpose: a translucent board over a conversation is unreadable. */
  background: var(--dsw-alias-bg-layer-1);
  box-shadow:
    0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent),
    0 12px 32px color-mix(in srgb, var(--dsw-alias-label-primary) 22%, transparent);
}

.status-board__overlay:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}

.status-board__overlay-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 10px 10px 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}

.status-board__overlay-heading {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  gap: 1px;
}

.status-board__overlay-title {
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 650;
  letter-spacing: 0;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-board__overlay-subtitle {
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-board__overlay-close {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  transition: background 100ms ease, color 100ms ease;
}

.status-board__overlay-close:hover {
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
}

.status-board__overlay-close:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}

.status-board__overlay-body {
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

/* Inside the overlay the bar already carries the title and the count, so the
   board's own head would repeat both. */
.status-board__overlay-body .status-board__head {
  display: none;
}

.status-board__overlay-body .status-board {
  height: auto;
  background: transparent;
}

/* ── Nav chevron ─────────────────────────────────────────────────────────── */

.status-board__nav-chevron {
  position: absolute;
  right: 9px;
  top: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 10px;
  height: 10px;
  color: var(--dsw-alias-label-secondary);
  line-height: 1;
  transform: translateY(-50%);
  transition: color 120ms ease;
}

.status-board__nav-chevron[data-open="true"] {
  color: var(--dsw-alias-label-primary);
}

/* ── Shared status marker ─────────────────────────────────────────────────── */

/* Directory and session markers share a hue but not a weight: the directory is
   the filled, stronger variant; the session is the hollow/soft one. The motion
   encodes the state on session rows only: a slow breath for a decision waiting
   on a human, a soft pulse for work in flight, stillness for history. Directory
   markers are deliberately static; only the sessions themselves are alive. */
.status-board-status {
  --sb-status-size: 12px;
  --sb-status: var(--dsw-alias-label-tertiary);
  --sb-status-soft: color-mix(in srgb, var(--sb-status) 55%, transparent);
  position: relative;
  display: inline-grid;
  place-items: center;
  flex: 0 0 auto;
  width: var(--sb-status-size);
  height: var(--sb-status-size);
}

.status-board-status[data-variant="folder"] {
  --sb-status-size: 16px;
}

.status-board-status[data-bucket="decision"] {
  --sb-status: var(--dsw-alias-state-warn-label);
}

.status-board-status[data-bucket="unread"] {
  --sb-status: var(--dsw-alias-state-success-primary);
}

.status-board-status[data-bucket="executing"] {
  --sb-status: var(--dsw-alias-state-business-primary);
}

.status-board-status::before,
.status-board-status::after {
  content: "";
  grid-area: 1 / 1;
  box-sizing: border-box;
  border-radius: 50%;
}

/* Decision: a filled dot in a breathing halo (directory), a hollow breathing
   ring (session). */
.status-board-status[data-bucket="decision"][data-variant="folder"]::before {
  width: 8px;
  height: 8px;
  background: var(--sb-status);
}

.status-board-status[data-bucket="decision"][data-variant="folder"]::after {
  width: 16px;
  height: 16px;
  border: 1px solid var(--sb-status-soft);
}

.status-board-status[data-bucket="decision"][data-variant="row"]::before {
  width: 9px;
  height: 9px;
  border: 1.5px solid var(--sb-status);
  background: transparent;
  animation: status-board-status-breathe-soft 2.6s ease-in-out infinite;
}

/* Executing: the directory is a static arc with a solid core; a session row is
   a softly pulsing arc. No rotation: a board left open should not spin at the
   user. */
.status-board-status[data-bucket="executing"][data-variant="folder"]::before {
  width: 12px;
  height: 12px;
  border: 2px solid var(--sb-status-soft);
  border-top-color: var(--sb-status);
}

.status-board-status[data-bucket="executing"][data-variant="folder"]::after {
  width: 4px;
  height: 4px;
  background: var(--sb-status);
}

.status-board-status[data-bucket="executing"][data-variant="row"]::before {
  width: 9px;
  height: 9px;
  border: 1.5px solid var(--sb-status-soft);
  border-top-color: var(--sb-status);
  animation: status-board-status-pulse 1.8s ease-in-out infinite;
}

/* Unread: a solid green core with a soft halo (directory), or a hollow green ring (session). */
.status-board-status[data-bucket="unread"][data-variant="folder"]::before {
  width: 8px;
  height: 8px;
  background: var(--sb-status);
}

.status-board-status[data-bucket="unread"][data-variant="folder"]::after {
  width: 16px;
  height: 16px;
  border: 1px solid var(--sb-status-soft);
}

.status-board-status[data-bucket="unread"][data-variant="row"]::before {
  width: 8px;
  height: 8px;
  border: 1.5px solid var(--sb-status);
  background: transparent;
}

/* Recent: a static dot with a faint ring (directory), a static hollow ring
   (session). */
.status-board-status[data-bucket="recent"][data-variant="folder"]::before {
  width: 6px;
  height: 6px;
  background: var(--sb-status);
}

.status-board-status[data-bucket="recent"][data-variant="folder"]::after {
  width: 14px;
  height: 14px;
  border: 1px solid var(--sb-status-soft);
}

.status-board-status[data-bucket="recent"][data-variant="row"]::before {
  width: 8px;
  height: 8px;
  border: 1.5px solid var(--sb-status-soft);
  background: transparent;
}

/* Completion reminder: a run finished and the session has not been opened since.

   Drawn as a dot on the marker's corner rather than as a second element in the row,
   because the two facts are independent - a row can be waiting on the user and also
   carry an unread completion. The ring lifts it off whatever it overlaps, so it stays
   legible on the amber decision ring as well as on the plain recent one. */
.status-board-status[data-unopened="true"]::after {
  content: "";
  position: absolute;
  /* Sits outside the ring rather than on it: at -2px the dot covered a quarter of the
     status ring, so the row read as a ring with a bite taken out. -4px keeps the two
     shapes separate at both marker sizes. */
  /* Tucked onto the ring's upper-right shoulder. Further out and the dot reads as a
     separate glyph competing with the mark; further in and it bites the ring. */
  top: -2px;
  right: -2px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--dsw-alias-state-success-primary);
  /* One thin surface ring, so the dot separates from the mark underneath without its
     halo growing larger than the mark itself. */
  box-shadow: 0 0 0 1.5px var(--dsw-alias-bg-layer-1);
  grid-area: auto;
  animation: none;
}

/* The folder marker is 16px, so the same visual gap needs a smaller offset. */
.status-board-status[data-variant="folder"][data-unopened="true"]::after {
  top: -1px;
  right: -1px;
}

@keyframes status-board-status-breathe-soft {
  0%,
  100% {
    opacity: 0.5;
  }

  50% {
    opacity: 1;
  }
}

/* A directory with no sessions is not a live state: keep its shape, drop the
   motion and dim it so a zero never reads as an alarm. */
.status-board-status[data-empty="true"]::before,
.status-board-status[data-empty="true"]::after {
  opacity: 0.45;
  animation: none;
}

@keyframes status-board-status-pulse {
  0%,
  100% {
    opacity: 0.55;
    transform: scale(0.94);
  }

  50% {
    opacity: 1;
    transform: scale(1.06);
  }
}

@media (prefers-reduced-motion: reduce) {
  .status-board-status::before,
  .status-board-status::after {
    animation: none !important;
  }
}

/* ── Inline tree (entry ①) ───────────────────────────────────────────────── */

/* The portal container is inserted after the framework nav row inside
   nav.panelList. It is a normal flex child there, so the tree pushes the
   Workspace browser down instead of floating over it. */
.status-board__tree-portal {
  display: block;
  flex: none;
  margin: 2px 2px 8px;
  padding: 3px;
  max-height: min(44vh, 400px);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
  border-radius: 9px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 62%, transparent);
}

.status-board__tree-portal[hidden] {
  display: none;
}

.status-board-tree {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 0;
  padding: 0;
}

.status-board-tree__folder {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.status-board-tree__heading {
  margin: 0;
  font: inherit;
  font-weight: inherit;
}

.status-board-tree__toggle {
  display: flex;
  align-items: center;
  gap: 7px;
  box-sizing: border-box;
  width: 100%;
  min-height: 30px;
  padding: 3px 6px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12.5px;
  font-weight: 650;
  text-align: left;
  cursor: pointer;
}

.status-board-tree__toggle:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

.status-board-tree__toggle:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}

.status-board-tree__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  font-size: 12.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-board-tree__count {
  flex: 0 0 auto;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

/* Same meaning as the panel's suffix, sized for the sidebar's smaller type. */
.status-board-tree__count-unopened {
  margin-left: 4px;
  font-size: 10.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-state-success-primary);
}

.status-board-tree__count-unopened::before {
  content: "\00b7";
  margin-right: 3px;
  color: var(--dsw-alias-label-tertiary);
}

.status-board-tree__folder[data-bucket="decision"][data-count-empty="false"] .status-board-tree__count {
  color: var(--dsw-alias-state-warn-primary);
}

.status-board-tree__rows {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 0;
  padding: 0 0 4px 18px;
  list-style: none;
}

.status-board-tree__row {
  display: flex;
  align-items: center;
  gap: 7px;
  box-sizing: border-box;
  width: 100%;
  min-height: 28px;
  padding: 4px 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  text-align: left;
}

button.status-board-tree__row {
  cursor: pointer;
}

button.status-board-tree__row:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

.status-board-tree__row:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}



.status-board-tree__title {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  font-size: 12px;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-board-tree__time {
  flex: 0 0 auto;
  margin-left: auto;
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  line-height: 1.3;
}

.status-board-tree__empty {
  margin: 0;
  padding: 2px 6px 5px 21px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
}

.status-board-tree__truncated {
  margin: 0;
  padding: 1px 6px 3px 21px;
  color: var(--dsw-alias-label-secondary);
  font-size: 10px;
}

.status-board-tree__alert {
  margin: 2px 4px 4px;
  padding: 5px 7px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent);
  border-radius: 6px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);
  color: var(--dsw-alias-state-error-primary);
  font-size: 11px;
}

/* Degraded placement used only when the shell no longer exposes a nav to
   portal into. It is still the same tree, just anchored under the row. */
.status-board__tree-fallback {
  z-index: 60;
  max-height: 60vh;
  overflow-y: auto;
  padding: 4px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  box-shadow:
    0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent),
    0 12px 32px color-mix(in srgb, var(--dsw-alias-label-primary) 22%, transparent);
  pointer-events: auto;
}

/* ── Decision row answer toggle ──────────────────────────────────────────── */

.status-board__row-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.status-board__row-line {
  display: flex;
  align-items: center;
  gap: 2px;
}

.status-board__row-line > .status-board__row {
  flex: 1 1 auto;
  min-width: 0;
}

.status-board__answer-toggle {
  flex: 0 0 auto;
  padding: 3px 7px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-state-business-primary);
  font: inherit;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
}

.status-board__answer-toggle:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

.status-board__answer-toggle:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}

.status-board__qcard-host {
  padding: 2px 0 4px 18px;
}

/* ── Question card (L2) ──────────────────────────────────────────────────── */

.status-board__qcard {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 10px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-label) 24%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-label) 4%, var(--dsw-alias-bg-layer-1));
}

.status-board__qcall {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.status-board__qcall + .status-board__qcall {
  padding-top: 8px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}

.status-board__q {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.status-board__q-title {
  padding: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  font-weight: 650;
  line-height: 1.4;
}

.status-board__q-text {
  margin: 4px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 11.5px;
  line-height: 1.5;
}

.status-board__q-detail {
  margin-top: 5px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
}

.status-board__q-detail summary {
  cursor: pointer;
  color: var(--dsw-alias-state-business-primary);
}

.status-board__q-detail p {
  margin: 4px 0 0;
  white-space: pre-wrap;
}

.status-board__q-options {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 7px;
}

.status-board__q-option {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  box-sizing: border-box;
  width: 100%;
  padding: 7px 9px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 7px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 11.5px;
  text-align: left;
  cursor: pointer;
}

.status-board__q-option:hover {
  background: var(--dsw-alias-bg-layer-2);
}

.status-board__q-option[data-selected="true"] {
  border-color: var(--dsw-alias-state-business-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, var(--dsw-alias-bg-layer-1));
}

.status-board__q-option:disabled {
  opacity: 0.6;
  cursor: default;
}

.status-board__q-option:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}

.status-board__q-option-label {
  font-weight: 600;
}

.status-board__q-option-mark {
  position: relative;
  flex: 0 0 auto;
  width: 14px;
  height: 14px;
  margin-top: 2px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 50%;
  background: var(--dsw-alias-bg-layer-1);
}

.status-board__q-option-mark[data-selected="true"] {
  border-color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-state-business-primary);
}

.status-board__q-option-mark[data-selected="true"]::after {
  content: "";
  position: absolute;
  left: 4px;
  top: 1px;
  width: 3px;
  height: 6px;
  border: solid var(--dsw-alias-label-primary-foreground);
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
}

.status-board__q-option-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 1px;
}

.status-board__q-option-desc {
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  line-height: 1.4;
}

.status-board__q-custom {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 7px;
}

.status-board__q-custom-label {
  color: var(--dsw-alias-label-secondary);
  font-size: 10px;
}

.status-board__q-input {
  box-sizing: border-box;
  width: 100%;
  min-height: 30px;
  padding: 5px 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 6px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 11.5px;
}

.status-board__q-input:focus-visible {
  border-color: var(--dsw-alias-state-business-primary);
  outline: none;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent);
}

.status-board__q-hint {
  margin: 5px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 10px;
}

.status-board__q-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin-top: 8px;
}

.status-board__q-submit {
  padding: 6px 12px;
  border: 0;
  border-radius: 7px;
  background: var(--dsw-alias-state-business-primary);
  color: var(--dsw-alias-label-primary-foreground);
  font: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}

.status-board__q-submit:disabled {
  opacity: 0.5;
  cursor: default;
}

.status-board__q-submit:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 2px;
}

.status-board__q-open {
  padding: 6px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 7px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 11px;
  cursor: pointer;
}

.status-board__q-open:hover {
  background: var(--dsw-alias-bg-layer-2);
}

.status-board__q-open:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 2px;
}

.status-board__q-note {
  flex: 1 1 auto;
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  line-height: 1.45;
}

.status-board__q-error {
  margin: 4px 0 0;
  color: var(--dsw-alias-state-error-primary);
  font-size: 10.5px;
  line-height: 1.45;
}

.status-board__q-sent {
  margin: 4px 0 0;
  color: var(--dsw-alias-state-business-primary);
  font-size: 10.5px;
  line-height: 1.45;
}

/* ── Floating entry button (entry ②) ─────────────────────────────────────── */

/* The entry. Its position comes from the plugin once the user has moved it
   (inline left/top) and from this corner otherwise, so the narrow-screen overrides
   below still matter for someone who never drags anything. */
.status-board__fab {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 62;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 44px;
  height: 44px;
  min-width: 44px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  box-shadow: none;
  cursor: grab;
  pointer-events: auto;
  appearance: none;
  -webkit-appearance: none;
  /* The button owns the gesture: without this a touch drag scrolls the
     conversation behind it instead of moving the entry. */
  touch-action: none;
  user-select: none;
  transition: transform 140ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.status-board__fab:hover {
  transform: scale(1.08);
}

.status-board__fab:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 3px;
}

/* Dragging: the pointer stays over the button for the whole gesture, so a hover
   repaint would flicker; the lifted shadow is what makes the move read as real. */
.status-board__fab--dragging {
  cursor: grabbing;
  transform: scale(1.12);
  filter: drop-shadow(0 4px 12px color-mix(in srgb, var(--dsw-alias-state-business-primary) 30%, transparent));
}

.status-board__fab--dragging:hover {
  transform: scale(1.12);
}

/* ── Donut Ring SVG ──────────────────────────────────────────────────────── */

.status-board__fab-svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
  pointer-events: none;
}

.status-board__fab-backdrop {
  fill: var(--dsw-alias-bg-layer-1);
  filter: drop-shadow(0 2px 6px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent));
}

.status-board__fab-track {
  fill: none;
  stroke: color-mix(in srgb, var(--dsw-alias-border-l2) 75%, transparent);
  stroke-width: 3.5;
}

.status-board__fab-seg {
  fill: none;
  stroke-width: 3.5;
  stroke-linecap: round;
  transition: stroke-dasharray 280ms ease, stroke-dashoffset 280ms ease, opacity 200ms ease;
}

.status-board__fab-seg--decision {
  stroke: var(--dsw-alias-state-warn-label);
}

.status-board__fab-seg--executing {
  stroke: var(--dsw-alias-state-business-primary);
}

.status-board__fab-seg--unread {
  stroke: var(--dsw-alias-state-success-primary);
}

.status-board__fab-seg--recent {
  stroke: color-mix(in srgb, var(--dsw-alias-label-secondary) 85%, transparent);
}

.status-board__fab-center {
  position: relative;
  z-index: 2;
  font-size: 13.5px;
  font-weight: 750;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary);
}

/* ── Hover Tooltip ───────────────────────────────────────────────────────── */

.status-board__fab-tooltip {
  position: fixed;
  z-index: 70;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 175px;
  padding: 9px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  box-shadow:
    0 4px 6px color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent),
    0 12px 28px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);
  pointer-events: none;
  transition: opacity 140ms ease;
}

.status-board__fab-tooltip-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 5px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  font-size: 11px;
  font-weight: 650;
  color: var(--dsw-alias-label-secondary);
}

.status-board__fab-tooltip-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.status-board__fab-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--dsw-alias-label-primary);
}

.status-board__fab-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
}

.status-board__fab-count {
  font-size: 11.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary);
}

/* A zero keeps its place but recedes, matching the dimmed marker beside it. */
.status-board__fab-count[data-empty="true"] {
  color: var(--dsw-alias-label-secondary);
  opacity: 0.55;
}

/* The panel carries no anchor of its own: the plugin places it from the entry's
   rectangle on every open and on every move, which is what keeps the two together.
   Only its size stays here. */
.status-board__overlay--fab {
  position: fixed;
  z-index: 61;
  width: min(382px, calc(100vw - 24px));
  max-height: min(70vh, 560px);
}

/* Sits left of the close button and matches its footprint. */
.status-board__overlay-reset {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background 100ms ease, color 100ms ease;
}

.status-board__overlay-reset svg {
  width: 13px;
  height: 13px;
  display: block;
}

.status-board__overlay-reset:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
}

.status-board__overlay-reset:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}

/* Present but unavailable. 0.42 rather than the usual 0.3: at 0.3 the glyph
   composites to about 1.3:1 against the bar and reads as "nothing here" instead of
   "present but unavailable". WCAG exempts disabled controls from the contrast
   minimum, so this is about affordance, not compliance. */
.status-board__overlay-reset:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

@media (max-width: 900px) {
  /* Narrow windows let the composer reach the frame edge. Lift the button
     above it rather than covering the send control. */
  .status-board__fab {
    bottom: 96px;
  }

  .status-board__overlay--fab {
    bottom: 144px;
  }
}

@media (max-width: 720px) {
  .status-board__fab {
    right: 12px;
    bottom: 88px;
  }

  .status-board__overlay--fab {
    max-height: min(62vh, 520px);
  }
}
`;
// src/client/Panel.tsx
/**
* The board view — rendered inside the floating popover (entry ②), not as a
* full main-column page.
*
* Layout consequences of that destination:
* - One column, not a responsive grid: the floating panel is ~380px wide, so a
*   multi-column grid would collapse anyway and only waste vertical rhythm.
* - Compact rows: a state dot, one ellipsised title line, and the relative time.
*   The workspace path moves to the tooltip.
* - Boards are collapsible sections with a live count, so a collapsed board
*   still states how much it hides.
* - Decision rows with a `userQuestions` payload get an inline answer card
*   (continued questions submit through the Remote; open questions point at the
*   session's own card).
*
* Design notes (Nielsen's heuristics where they bite):
* - *Visibility of system status*: counts per board, and loading is distinct
*   from empty.
* - *Recognition over recall*: the two boards that need attention start
*   expanded; only the archival board starts collapsed.
* - *Accessibility*: each section header is an `<h2>` wrapping a disclosure
*   `<button>` (the WAI-ARIA accordion pattern), so the heading survives in the
*   accessibility tree. `aria-controls` always resolves because the region stays
*   mounted and is hidden with `hidden`.
* @module dsh-plugin-status-board/client/Panel
*/
/**
* Filter rows by a case-insensitive substring of the title.
*
* This module replaces the shipped workspace browser, whose search box is gone
* with it; without a filter, a long list of sessions in a 280px column is not
* navigable. Matching the title only is deliberate: the workspace path is not
* rendered, so matching it would produce rows that appear to match nothing.
*/
function matchesFilter(entries, query) {
	const needle = query.trim().toLowerCase();
	if (needle.length === 0) return entries;
	return entries.filter((entry) => entry.title.toLowerCase().includes(needle));
}
/** How often relative timestamps are refreshed while nothing else changes. */
const CLOCK_INTERVAL_MS = 3e4;
/**
* A coarse clock for relative timestamps.
*
* The store only republishes when session data changes, so a sidebar left open
* on an idle page would otherwise keep saying "just now" for an hour.
*/
function useRelativeClock() {
	const [now, setNow] = (0, react.useState)(() => Date.now());
	(0, react.useEffect)(() => {
		const timer = setInterval(() => setNow(Date.now()), CLOCK_INTERVAL_MS);
		return () => {
			clearInterval(timer);
		};
	}, []);
	return now;
}
/** The chevron drawn by the toggle; pure markup, no icon dependency. */
function Chevron({ collapsed }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
		className: "status-board__chevron",
		"data-collapsed": String(collapsed),
		viewBox: "0 0 12 12",
		"aria-hidden": "true",
		focusable: "false",
		style: {
			width: 10,
			height: 10,
			display: "block"
		},
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
			d: "M2.5 4.5 6 8l3.5-3.5",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.8",
			strokeLinecap: "round",
			strokeLinejoin: "round"
		})
	});
}
/** The board's own glyph, reused by any icon surface. */
function BoardGlyph({ size = 16 }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 16 16",
		"aria-hidden": "true",
		focusable: "false",
		style: { display: "block" },
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
				x: "1.75",
				y: "2.25",
				width: "12.5",
				height: "11.5",
				rx: "2",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.4"
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M1.75 6.25h12.5",
				stroke: "currentColor",
				strokeWidth: "1.4"
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M6 6.25v7.5",
				stroke: "currentColor",
				strokeWidth: "1.4"
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
				cx: "4",
				cy: "4.25",
				r: "0.9",
				fill: "currentColor"
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
				cx: "6.9",
				cy: "4.25",
				r: "0.9",
				fill: "currentColor"
			})
		]
	});
}
/** One row. Exported for the view tests, which exercise the real click path. */
function Row({ entry, bucket, translate, now, onOpen, answerQuestion }) {
	const unopened = isCompletionUnread(useUnreadStatuses(), entry.id);
	const meta = formatRelativeTime(now, entry.lastActivityAt, translate);
	const tooltip = entry.workspacePath === void 0 ? entry.title : `${entry.title}\n${entry.workspacePath}`;
	const metaId = `status-board-meta-${entry.id}`;
	const cardId = `status-board-question-${(0, react.useId)()}`;
	const [expanded, setExpanded] = (0, react.useState)(false);
	const content = [
		/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusMark, {
			bucket,
			variant: "row",
			unopened
		}, "dot"),
		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			className: "status-board__row-title",
			children: entry.title
		}, "title"),
		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			className: "status-board__row-meta",
			id: metaId,
			children: meta
		}, "meta")
	];
	const hasQuestions = entry.questions !== void 0 && entry.questions.length > 0;
	const row = onOpen === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: "status-board__row",
		"data-state": bucket,
		title: tooltip,
		children: content
	}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
		type: "button",
		className: "status-board__row",
		"data-state": bucket,
		title: tooltip,
		"aria-label": unopened ? `${entry.title}, ${translate("tree.unopened")}` : entry.title,
		"aria-describedby": metaId,
		onClick: () => onOpen(entry.id),
		children: content
	});
	if (!hasQuestions) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: row });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
		className: "status-board__row-item",
		"data-state": bucket,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: "status-board__row-line",
			children: [row, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: "status-board__answer-toggle",
				"aria-expanded": expanded,
				"aria-controls": cardId,
				"aria-label": `${translate("action.answer")}: ${entry.title}`,
				title: translate("action.answer"),
				onClick: () => setExpanded((value) => !value),
				children: translate("action.answer")
			})]
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			id: cardId,
			className: "status-board__qcard-host",
			hidden: !expanded,
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(QuestionCard, {
				entry,
				translate,
				onOpenSession: onOpen,
				answerQuestion
			})
		})]
	});
}
/** One collapsible board section. */
function Bucket({ id, state, store, translate, now, query, onOpenSession, answerQuestion, entriesOverride }) {
	const board = state.board.buckets.find((candidate) => candidate.id === id);
	const entries = entriesOverride ?? board?.entries ?? [];
	if (id !== "unread" && board?.entries === void 0 && entriesOverride === void 0) return null;
	const instanceId = (0, react.useId)();
	const headingId = `status-board-heading-${instanceId}`;
	const regionId = `status-board-region-${instanceId}`;
	const statuses = useUnreadStatuses();
	const visible = matchesFilter(entries, query);
	const [unreadCollapsed, setUnreadCollapsed] = (0, react.useState)(false);
	const collapsed = id === "unread" ? unreadCollapsed : isCollapsed(state.collapse, id);
	const count = visible.length;
	const name = translate(`bucket.${id}`);
	const hint = id === "recent" ? recentWindowHint(state.board.windowHours, translate) : translate(`bucket.${id}Hint`, { hours: state.board.windowHours });
	const empty = translate(`bucket.${id}Empty`);
	const filtering = query.trim().length > 0;
	const unopenedCount = id === "unread" ? 0 : countCompletionUnread(statuses, visible);
	if (filtering && count === 0) return null;
	if (!filtering && count === 0 && !state.config.showEmptyBuckets) return null;
	const loading = state.status === "loading" && count === 0;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
		className: "status-board__card",
		"data-bucket": id,
		"data-count-empty": count === 0,
		"aria-labelledby": headingId,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
			className: "status-board__heading",
			id: headingId,
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "status-board__toggle",
				"aria-expanded": !collapsed,
				"aria-controls": regionId,
				"aria-label": bucketToggleLabel(translate, name, collapsed, count),
				title: hint,
				onClick: () => {
					if (id === "unread") setUnreadCollapsed((prev) => !prev);
					else store.toggle(id);
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Chevron, { collapsed }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusMark, {
						bucket: id,
						variant: "folder",
						empty: count === 0
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "status-board__name-text",
						children: name
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "status-board__count",
						"aria-hidden": "true",
						children: count
					}),
					unopenedCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "status-board__count-unopened",
						"aria-hidden": "true",
						children: [
							translate("bucket.unopened"),
							" ",
							unopenedCount
						]
					}) : null
				]
			})
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			id: regionId,
			role: "group",
			"aria-label": name,
			hidden: collapsed,
			children: [loading ? null : count === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "status-board__empty",
				children: empty
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: "status-board__rows",
				children: visible.map((entry) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Row, {
					entry,
					bucket: id,
					translate,
					now,
					onOpen: onOpenSession,
					answerQuestion
				}, entry.id))
			}), board?.truncated && board.truncated > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "status-board__truncated",
				children: translate("summary.truncated", { count: board.truncated })
			}) : null]
		})]
	});
}
/**
* The board module.
*
* @param props - the store plus the navigation seam.
*/
function BoardPanel({ store, resolveNavigation, answerQuestion }) {
	const onOpenSession = resolveNavigation?.();
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BoardPanelBody, {
		store,
		onOpenSession,
		answerQuestion
	});
}
/** The subscribed body. */
function BoardPanelBody({ store, onOpenSession, answerQuestion }) {
	const state = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
	const translate = createTranslate(state.locale);
	const now = useRelativeClock();
	const statuses = useUnreadStatuses();
	const [query, setQuery] = (0, react.useState)("");
	const headingId = `status-board-title-${(0, react.useId)()}`;
	const filterId = `status-board-filter-${(0, react.useId)()}`;
	const total = totalRows(state.board);
	const recentBoard = state.board.buckets.find((b) => b.id === "recent");
	const unreadEntries = (recentBoard?.entries ?? []).filter((entry) => isCompletionUnread(statuses, entry.id));
	const cleanRecentEntries = (recentBoard?.entries ?? []).filter((entry) => !isCompletionUnread(statuses, entry.id));
	const visibleUnreadTotal = matchesFilter(unreadEntries, query).length;
	const visibleTotal = BUCKET_IDS.reduce((sum, id) => {
		const board = state.board.buckets.find((candidate) => candidate.id === id);
		if (board === void 0) return sum;
		return sum + matchesFilter(id === "recent" ? cleanRecentEntries : board.entries, query).length;
	}, visibleUnreadTotal);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: "status-board",
		"aria-labelledby": headingId,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: PANEL_CSS }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "status-board__head",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
					className: "status-board__title",
					id: headingId,
					children: translate("panel.title")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "status-board__total",
					children: translate("summary.total", { total })
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
				className: "status-board__filter-label",
				htmlFor: filterId,
				hidden: true,
				children: translate("action.filter")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
				id: filterId,
				className: "status-board__filter",
				type: "search",
				value: query,
				placeholder: translate("action.filter"),
				"aria-label": translate("action.filter"),
				onChange: (event) => setQuery(event.target.value)
			}),
			state.status === "error" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "status-board__alert",
				role: "alert",
				children: translate("state.error")
			}) : null,
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "status-board__scroll",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Bucket, {
						id: "decision",
						state,
						store,
						translate,
						now,
						query,
						onOpenSession,
						answerQuestion
					}, "decision"),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Bucket, {
						id: "executing",
						state,
						store,
						translate,
						now,
						query,
						onOpenSession,
						answerQuestion
					}, "executing"),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Bucket, {
						id: "unread",
						state,
						store,
						translate,
						now,
						query,
						onOpenSession,
						answerQuestion,
						entriesOverride: unreadEntries
					}, "unread"),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Bucket, {
						id: "recent",
						state,
						store,
						translate,
						now,
						query,
						onOpenSession,
						answerQuestion,
						entriesOverride: cleanRecentEntries
					}, "recent")
				]
			}),
			state.status === "loading" && total === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "status-board__empty",
				role: "status",
				children: translate("state.loading")
			}) : null,
			state.status === "ready" && total === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "status-board__empty",
				children: translate("state.empty")
			}) : null,
			state.status !== "loading" && total > 0 && visibleTotal === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "status-board__empty",
				role: "status",
				children: translate("state.noMatch")
			}) : null
		]
	});
}
// src/client/Tree.tsx
/**
* The sidebar's inline status tree.
*
* This surface is deliberately a *navigation* tree, not a board: it mirrors the
* Workspace browser's click contract (click a session row → open that session)
* and renders no approval or answer controls. Question cards live in the
* floating board (entry ②), where there is room for them.
*
* Shape: one disclosure per board, each containing the sessions classified into
* that board. The three boards double as the three "project" folders the user
* asked for, so the tree needs no separate grouping layer.
*
* The component is rendered through a portal into the sidebar's `nav` (see
* `overlay.tsx`); it therefore inherits the sidebar's width and theme instead of
* being a floating surface.
* @module dsh-plugin-status-board/client/Tree
*/
/** One session row in a folder. */
function TreeRow({ entry, bucket, translate, now, onOpenSession }) {
	const unopened = isCompletionUnread(useUnreadStatuses(), entry.id);
	const time = formatRelativeTime(now, entry.lastActivityAt, translate);
	const tooltip = entry.workspacePath === void 0 ? entry.title : `${entry.title}\n${entry.workspacePath}`;
	const content = [
		/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusMark, {
			bucket,
			variant: "row",
			unopened
		}, "dot"),
		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			className: "status-board-tree__title",
			children: entry.title
		}, "title"),
		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			className: "status-board-tree__time",
			children: time
		}, "time")
	];
	if (onOpenSession === void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: "status-board-tree__row",
		title: tooltip,
		children: content
	}) });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
		type: "button",
		className: "status-board-tree__row",
		title: tooltip,
		"aria-label": unopened ? `${translate("tree.session", { name: entry.title })}, ${translate("tree.unopened")}` : translate("tree.session", { name: entry.title }),
		onClick: () => onOpenSession(entry.id),
		children: content
	}) });
}
/** One collapsible status folder. */
function TreeFolder({ id, store, translate, now, onOpenSession, entriesOverride }) {
	const state = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
	const statuses = useUnreadStatuses();
	const board = state.board.buckets.find((candidate) => candidate.id === id);
	const entries = entriesOverride ?? board?.entries ?? [];
	if (id !== "unread" && board?.entries === void 0 && entriesOverride === void 0) return null;
	const [unreadCollapsed, setUnreadCollapsed] = (0, react.useState)(false);
	const collapsed = id === "unread" ? unreadCollapsed : isCollapsed(state.collapse, id);
	const name = translate(`bucket.${id}`);
	const hint = id === "recent" ? recentWindowHint(state.board.windowHours, translate) : translate(`bucket.${id}Hint`, { hours: state.board.windowHours });
	const empty = translate(`bucket.${id}Empty`);
	const count = entries.length;
	const unopenedCount = id === "unread" ? 0 : countCompletionUnread(statuses, entries);
	const regionId = `status-board-tree-region-${id}`;
	const loading = state.status === "loading" && count === 0;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
		className: "status-board-tree__folder",
		"data-bucket": id,
		"data-count-empty": count === 0,
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
			className: "status-board-tree__heading",
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "status-board-tree__toggle",
				"aria-expanded": !collapsed,
				"aria-controls": regionId,
				"aria-label": bucketToggleLabel(translate, name, collapsed, count),
				title: hint,
				onClick: () => {
					if (id === "unread") setUnreadCollapsed((prev) => !prev);
					else store.toggle(id);
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Chevron, { collapsed }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusMark, {
						bucket: id,
						variant: "folder",
						empty: count === 0
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "status-board-tree__name",
						children: name
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "status-board-tree__count",
						"aria-hidden": "true",
						children: count
					}),
					unopenedCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "status-board-tree__count-unopened",
						"aria-hidden": "true",
						children: [
							translate("bucket.unopened"),
							" ",
							unopenedCount
						]
					}) : null
				]
			})
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			id: regionId,
			role: "group",
			"aria-label": name,
			hidden: collapsed,
			children: [loading ? null : count === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "status-board-tree__empty",
				children: empty
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: "status-board-tree__rows",
				children: entries.map((entry) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TreeRow, {
					entry,
					bucket: id,
					translate,
					now,
					onOpenSession
				}, entry.id))
			}), board?.truncated && board.truncated > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "status-board-tree__truncated",
				children: translate("summary.truncated", { count: board.truncated })
			}) : null]
		})]
	});
}
/**
* The inline tree.
*
* @param props - the store plus the navigation seam.
*/
function StatusTree({ store, onOpenSession }) {
	const state = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
	const translate = createTranslate(state.locale);
	const now = useRelativeClock();
	const statuses = useUnreadStatuses();
	const recentBoard = state.board.buckets.find((b) => b.id === "recent");
	const unreadEntries = (recentBoard?.entries ?? []).filter((entry) => isCompletionUnread(statuses, entry.id));
	const cleanRecentEntries = (recentBoard?.entries ?? []).filter((entry) => !isCompletionUnread(statuses, entry.id));
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: "status-board-tree",
		role: "group",
		"aria-label": translate("tree.label"),
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: PANEL_CSS }),
			state.status === "error" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "status-board-tree__alert",
				role: "alert",
				children: translate("state.error")
			}) : null,
			state.status === "loading" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "status-board-tree__empty",
				role: "status",
				children: translate("state.loading")
			}) : null,
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TreeFolder, {
				id: "decision",
				store,
				translate,
				now,
				onOpenSession
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TreeFolder, {
				id: "executing",
				store,
				translate,
				now,
				onOpenSession
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TreeFolder, {
				id: "unread",
				store,
				translate,
				now,
				onOpenSession,
				entriesOverride: unreadEntries
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TreeFolder, {
				id: "recent",
				store,
				translate,
				now,
				onOpenSession,
				entriesOverride: cleanRecentEntries
			})
		]
	});
}
// src/client/fab-geometry.ts
/**
* Persistence key.
*
* Versioned like the collapse key next to it: a future shape change bumps the
* suffix and old data is ignored rather than misread.
*/
const FAB_POSITION_STORAGE_KEY = "dsh-plugin-status-board.fab.v1";
/**
* Narrow an untrusted value into a `FabPosition`.
*
* Only finite numbers are accepted. A stored `NaN`, a string, or a half-written
* record falls back to `undefined`, which the caller reads as "never dragged" -
* that is safer than trusting numbers that would place the entry nowhere.
*/
function parseFabPosition(value) {
	if (typeof value !== "object" || value === null) return void 0;
	const { left, top } = value;
	if (typeof left !== "number" || typeof top !== "number") return void 0;
	if (!Number.isFinite(left) || !Number.isFinite(top)) return void 0;
	return {
		left,
		top
	};
}
/** Serialize a position for persistence. */
function serializeFabPosition(position) {
	return JSON.stringify({
		left: position.left,
		top: position.top
	});
}
/** Read the persisted position, or `undefined` when absent or unusable. */
function readStoredFabPosition(storage) {
	if (storage === void 0) return void 0;
	let raw;
	try {
		raw = storage.getItem(FAB_POSITION_STORAGE_KEY);
	} catch {
		return;
	}
	if (raw === null) return void 0;
	try {
		return parseFabPosition(JSON.parse(raw));
	} catch {
		return;
	}
}
/** Persist a position, swallowing storage failures (quota, private mode). */
function writeStoredFabPosition(storage, position) {
	if (storage === void 0) return;
	try {
		storage.setItem(FAB_POSITION_STORAGE_KEY, serializeFabPosition(position));
	} catch {}
}
/**
* Forget the persisted position.
*
* Reset means "the key is gone", not "the default coordinates were written": a
* stored default would make the entry indistinguishable from one the user placed
* there, and the reset control could never become disabled again.
*/
function clearStoredFabPosition(storage) {
	if (storage === void 0) return;
	try {
		storage.removeItem(FAB_POSITION_STORAGE_KEY);
	} catch {}
}
/**
* Keep the entry inside the viewport.
*
* Clamping is a *render* concern: callers clamp to draw and keep the unclamped
* value in storage, so unplugging a monitor and plugging it back in restores the
* original placement instead of permanently collapsing it to the smaller screen.
*
* @param position - where the user put it.
* @param size - the entry's own box.
* @param viewport - the visible area.
* @param margin - gap kept from each edge.
*/
function clampFabPosition(position, size, viewport, margin = 8) {
	const maxLeft = Math.max(margin, viewport.width - size.width - margin);
	const maxTop = Math.max(margin, viewport.height - size.height - margin);
	return {
		left: Math.min(Math.max(position.left, margin), maxLeft),
		top: Math.min(Math.max(position.top, margin), maxTop)
	};
}
/**
* Place the panel relative to the entry.
*
* The panel has no position of its own - this is what makes dragging the entry
* move the panel with it. Two rules:
*
* 1. **Half-screen flip.** An entry in the lower half opens the panel upward and
*    one in the upper half opens it downward. A single midpoint test covers all
*    four quadrants; "always open upward" would push the panel off-screen as soon
*    as the entry is dragged near the top.
* 2. **Edge clamp.** The panel is right-aligned to the entry, then nudged inside
*    the viewport. Dragging the entry into a corner therefore moves the panel
*    rather than clipping it.
*
* `panel.height` must be the measured height. A guessed maximum leaves a visible
* gap when the content is short, so the caller measures before calling.
*/
function resolvePanelPlacement(anchor, panel, viewport, gap = 10, margin = 12) {
	const opensUp = anchor.top + anchor.height / 2 > viewport.height / 2;
	return {
		left: Math.min(Math.max(anchor.left + anchor.width - panel.width, margin), Math.max(margin, viewport.width - panel.width - margin)),
		top: Math.min(Math.max(opensUp ? anchor.top - gap - panel.height : anchor.top + anchor.height + gap, margin), Math.max(margin, viewport.height - panel.height - margin)),
		opensUp
	};
}
/**
* Move a position by a fixed step, used by the arrow keys.
*
* Keyboard users cannot drag, so without this the only way to change the position
* would be a pointer. The result is left unclamped for the caller to render-clamp,
* exactly like a drag.
*/
function nudgeFabPosition(position, dx, dy) {
	return {
		left: position.left + dx,
		top: position.top + dy
	};
}
/**
* Track one drag gesture on the entry.
*
* @param readPosition - current on-screen position, read at press time so the drag
*   starts from wherever the entry actually is (including after a clamp).
* @param handlers - callbacks fired as the gesture progresses.
*/
function useFabDrag(readPosition, handlers) {
	const [dragging, setDragging] = (0, react.useState)(false);
	const dragRef = (0, react.useRef)(null);
	const ignoreClickRef = (0, react.useRef)(false);
	const handlersRef = (0, react.useRef)(handlers);
	(0, react.useEffect)(() => {
		handlersRef.current = handlers;
	}, [handlers]);
	const onPointerDown = (0, react.useCallback)((event) => {
		if (event.pointerType === "mouse" && event.button !== 0) return;
		const target = event.currentTarget;
		dragRef.current = {
			pointerId: event.pointerId,
			startX: event.clientX,
			startY: event.clientY,
			origin: readPosition(),
			last: readPosition(),
			moved: 0,
			becameDrag: false
		};
		ignoreClickRef.current = false;
		try {
			target.setPointerCapture(event.pointerId);
		} catch {}
		event.preventDefault();
	}, [readPosition]);
	const onPointerMove = (0, react.useCallback)((event) => {
		const drag = dragRef.current;
		if (drag === null || event.pointerId !== drag.pointerId) return;
		const dx = event.clientX - drag.startX;
		const dy = event.clientY - drag.startY;
		drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
		if (!drag.becameDrag) {
			if (drag.moved <= 4) return;
			drag.becameDrag = true;
			setDragging(true);
			handlersRef.current.onDragStart();
		}
		drag.last = {
			left: drag.origin.left + dx,
			top: drag.origin.top + dy
		};
		handlersRef.current.onDragMove(drag.last);
	}, []);
	const endGesture = (0, react.useCallback)((event) => {
		const drag = dragRef.current;
		if (drag === null || event.pointerId !== drag.pointerId) return;
		dragRef.current = null;
		setDragging(false);
		try {
			if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
		} catch {}
		ignoreClickRef.current = drag.becameDrag;
		handlersRef.current.onDragEnd(drag.last, drag.moved);
	}, []);
	const onPointerUp = (0, react.useCallback)((event) => endGesture(event), [endGesture]);
	const onPointerCancel = (0, react.useCallback)((event) => endGesture(event), [endGesture]);
	return {
		dragging,
		shouldIgnoreClick: (0, react.useCallback)(() => {
			const ignore = ignoreClickRef.current;
			ignoreClickRef.current = false;
			return ignore;
		}, []),
		onPointerDown,
		onPointerMove,
		onPointerUp,
		onPointerCancel
	};
}
// src/client/overlay.tsx
/**
* The two entry surfaces.
*
* Entry ① is the sidebar row: its click expands a real, inline status tree
* (ported into the sidebar's `nav`) and never navigates. Entry ② is a compact
* floating button: clicking it opens the current board as a popover.
*
* Both surfaces are separate slot registrations with no shared React parent, so
* the open state lives in small external controllers and is read through
* `useSyncExternalStore`. The tree and the board share the store, not state:
* each controller owns its own open/closed bit.
*
* @module dsh-plugin-status-board/client/overlay
*/
/** Create one controller; `apply` owns one per surface for the module lifetime. */
function createOverlayController(initial = false) {
	let open = initial;
	const listeners = /* @__PURE__ */ new Set();
	const publish = (next) => {
		if (open === next) return;
		open = next;
		for (const listener of listeners) listener();
	};
	return {
		subscribe: (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		getSnapshot: () => open,
		toggle: () => publish(!open),
		close: () => publish(false)
	};
}
/** The three board counts, read from the same board the panel renders. */
function countBoards(state) {
	const countOf = (id) => {
		const board = state.board.buckets.find((candidate) => candidate.id === id);
		return board === void 0 ? 0 : board.entries.length;
	};
	return {
		decision: countOf("decision"),
		executing: countOf("executing"),
		recent: countOf("recent")
	};
}
/** Accessible name that states every count, since the trigger is icon+text only. */
function describeCounts(translate, counts) {
	const parts = [translate("panel.title"), `${translate("bucket.decision")} ${counts.decision}`];
	if (counts.unread !== void 0 && counts.unread > 0) parts.push(`${translate("bucket.unread")} ${counts.unread}`);
	parts.push(`${translate("bucket.executing")} ${counts.executing}`);
	parts.push(`${translate("bucket.recent")} ${counts.recent}`);
	return parts.join("，");
}
/** Circumference of the 44px SVG ring (r = 17). */
const DONUT_CIRCUMFERENCE = 106.814;
/** Compute stroke dasharray and offset for each of the 4 donut arcs (clockwise: decision -> executing -> unread -> recent). */
function computeDonutArcs(counts) {
	const total = counts.decision + counts.executing + counts.unread + counts.recent;
	if (total === 0) return {
		decision: {
			strokeDasharray: "0 106.81",
			strokeDashoffset: 0,
			opacity: 0
		},
		executing: {
			strokeDasharray: "0 106.81",
			strokeDashoffset: 0,
			opacity: 0
		},
		unread: {
			strokeDasharray: "0 106.81",
			strokeDashoffset: 0,
			opacity: 0
		},
		recent: {
			strokeDasharray: "0 106.81",
			strokeDashoffset: 0,
			opacity: 0
		}
	};
	let offset = 0;
	const seg = (count) => {
		if (count <= 0) return {
			strokeDasharray: "0 106.81",
			strokeDashoffset: 0,
			opacity: 0
		};
		const arc = count / total * DONUT_CIRCUMFERENCE;
		const res = {
			strokeDasharray: `${arc.toFixed(2)} ${(DONUT_CIRCUMFERENCE - arc).toFixed(2)}`,
			strokeDashoffset: -offset,
			opacity: 1
		};
		offset += arc;
		return res;
	};
	return {
		decision: seg(counts.decision),
		executing: seg(counts.executing),
		unread: seg(counts.unread),
		recent: seg(counts.recent)
	};
}
/** Find the direct child of `nav` that contains `row`, if one exists. */
function directChildOf(nav, row) {
	let cursor = row;
	while (cursor !== null && cursor.parentElement !== nav) cursor = cursor.parentElement;
	return cursor;
}
/** Insert the tree container after the row's nav child, or append it. */
function insertTree(nav, container, anchor) {
	if (anchor !== null && anchor.parentElement === nav) nav.insertBefore(container, anchor.nextSibling);
	else nav.append(container);
}
/**
* The sidebar-nav entry (entry ①).
*
* The framework renders this component inside its own nav-row button and gives
* the plugin only the icon cell. The row's click is captured to toggle the tree
* and to stop the shell from selecting a main column.
*
* The tree itself has no nested slot: it is a portal into the sidebar's
* `nav.panelList`, inserted after this row. If that DOM cannot be found (a
* future shell change), the same tree is rendered as a fixed panel under the
* row instead of silently disappearing.
*/
function BoardNavEntry({ tree, store, size, resolveNavigation, useSessionStatus, hiddenCompletion }) {
	const open = (0, react.useSyncExternalStore)(tree.subscribe, tree.getSnapshot, tree.getSnapshot);
	const state = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
	const statusMap = useSessionStatusMap(useSessionStatus, hiddenCompletion);
	const translate = createTranslate(state.locale);
	const iconRef = (0, react.useRef)(null);
	const warned = (0, react.useRef)(false);
	const [container, setContainer] = (0, react.useState)(null);
	const [fallback, setFallback] = (0, react.useState)(null);
	const collapsed = size >= 18;
	const counts = countBoards(state);
	const treeId = `status-board-tree-${(0, react.useId)()}`;
	const aria = describeCounts(translate, counts);
	(0, react.useEffect)(() => {
		const row = iconRef.current?.closest("button");
		if (row === null || row === void 0) return void 0;
		row.dataset.statusBoardEntry = "true";
		row.title = aria;
		row.setAttribute("aria-label", aria);
		const previousPosition = row.style.position;
		const previousPaddingRight = row.style.paddingRight;
		if (collapsed) {
			row.removeAttribute("aria-expanded");
			row.removeAttribute("aria-controls");
		} else {
			row.setAttribute("aria-expanded", String(open));
			row.setAttribute("aria-controls", treeId);
			row.style.position = "relative";
			row.style.paddingRight = "24px";
		}
		const capture = (event) => {
			event.preventDefault();
			event.stopPropagation();
			if (!collapsed) tree.toggle();
		};
		row.addEventListener("click", capture, true);
		return () => {
			row.removeEventListener("click", capture, true);
			delete row.dataset.statusBoardEntry;
			row.removeAttribute("aria-expanded");
			row.removeAttribute("aria-controls");
			row.removeAttribute("aria-label");
			row.removeAttribute("title");
			row.style.position = previousPosition;
			row.style.paddingRight = previousPaddingRight;
		};
	}, [
		aria,
		collapsed,
		open,
		tree,
		treeId
	]);
	(0, react.useEffect)(() => {
		if (collapsed) tree.close();
	}, [collapsed, tree]);
	(0, react.useEffect)(() => {
		if (collapsed) {
			setContainer(null);
			setFallback(null);
			return;
		}
		const row = iconRef.current?.closest("button");
		if (row === null || row === void 0) return void 0;
		const nav = row.closest("nav");
		if (nav === null) {
			if (!warned.current) {
				warned.current = true;
				console.warn("[dsh-plugin-status-board] sidebar nav not found; using the anchored tree fallback");
			}
			return;
		}
		const box = document.createElement("div");
		box.className = "status-board__tree-portal";
		box.id = treeId;
		box.hidden = true;
		box.dataset.statusBoardTree = "true";
		const anchor = directChildOf(nav, row);
		insertTree(nav, box, anchor);
		const observer = new MutationObserver(() => {
			if (!box.isConnected) insertTree(nav, box, anchor?.isConnected === true ? anchor : null);
		});
		observer.observe(nav, { childList: true });
		setContainer(box);
		return () => {
			observer.disconnect();
			box.remove();
			setContainer(null);
		};
	}, [collapsed, treeId]);
	(0, react.useEffect)(() => {
		if (container !== null) container.hidden = !open;
	}, [container, open]);
	(0, react.useEffect)(() => {
		if (collapsed || container !== null || !open) {
			setFallback(null);
			return;
		}
		const row = iconRef.current?.closest("button");
		if (row === null || row === void 0) return;
		if (row.closest("nav") !== null) return;
		const rect = row.getBoundingClientRect();
		if (rect.width === 0) return;
		setFallback({
			left: rect.left,
			top: rect.bottom + 4,
			width: rect.width
		});
	}, [
		collapsed,
		container,
		open
	]);
	const onOpenSession = resolveNavigation();
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
			ref: iconRef,
			className: "status-board__nav-glyph",
			"data-open": open,
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(BoardGlyph, { size }), collapsed ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "status-board__nav-chevron",
				"data-open": open,
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Chevron, { collapsed: !open })
			})]
		}),
		container !== null && !collapsed ? (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(UnreadStatusContext.Provider, {
			value: statusMap,
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusTree, {
				store,
				onOpenSession
			})
		}), container) : null,
		fallback !== null && open && !collapsed ? (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			className: "status-board__tree-fallback",
			style: {
				position: "fixed",
				left: fallback.left,
				top: fallback.top,
				width: fallback.width
			},
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UnreadStatusContext.Provider, {
				value: statusMap,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusTree, {
					store,
					onOpenSession
				})
			})
		}), document.body) : null
	] });
}
/**
* The floating board (entry ②).
*
* A compact button that the user may drag anywhere in the viewport opens the board
* next to itself. Three rules shape this component:
*
* 1. **The entry owns the geometry.** The panel has no position of its own; it is
*    placed from the entry's rectangle every time it opens or the entry moves.
*    That is why dragging the entry takes the panel with it.
* 2. **A position is remembered, never corrected.** A resize clamps what is drawn
*    and leaves storage alone, so unplugging a monitor and plugging it back in
*    restores the original placement instead of collapsing it to the smaller
*    screen.
* 3. **Dragging is not clicking.** A gesture that travels past the threshold is a
*    move and suppresses the click that follows it; a gesture below it is a click
*    and toggles the panel.
*
* The panel is a non-modal popover: Escape and an outside press close it, focus
* moves into it on open and returns to the button on close.
*/
function BoardOverlay({ controller, store, resolveNavigation, answerQuestion, positionStorage, useSessionStatus, hiddenCompletion }) {
	const open = (0, react.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
	const state = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
	const statusMap = useSessionStatusMap(useSessionStatus, hiddenCompletion);
	const translate = createTranslate(state.locale);
	const panelRef = (0, react.useRef)(null);
	const fabRef = (0, react.useRef)(null);
	const wasOpen = (0, react.useRef)(false);
	const panelId = `status-board-overlay-${(0, react.useId)()}`;
	const counts = countBoards(state);
	const unreadCount = countCompletionUnread(statusMap, state.board.buckets.find((b) => b.id === "recent")?.entries ?? []);
	const recentCount = Math.max(0, counts.recent - unreadCount);
	const total = counts.decision + unreadCount + counts.executing + recentCount;
	const urgentCount = counts.decision + unreadCount;
	const centerText = urgentCount > 0 ? urgentCount : total > 0 ? total : 0;
	const donutArcs = computeDonutArcs({
		decision: counts.decision,
		executing: counts.executing,
		unread: unreadCount,
		recent: recentCount
	});
	const aria = describeCounts(translate, {
		decision: counts.decision,
		unread: unreadCount,
		executing: counts.executing,
		recent: recentCount
	});
	const [position, setPosition] = (0, react.useState)(() => readStoredFabPosition(positionStorage));
	const [viewport, setViewport] = (0, react.useState)(() => ({
		width: globalThis.innerWidth ?? 0,
		height: globalThis.innerHeight ?? 0
	}));
	(0, react.useEffect)(() => {
		const onResize = () => {
			setViewport({
				width: globalThis.innerWidth,
				height: globalThis.innerHeight
			});
		};
		globalThis.addEventListener("resize", onResize);
		return () => globalThis.removeEventListener("resize", onResize);
	}, []);
	const fabBox = (0, react.useCallback)(() => {
		const rect = fabRef.current?.getBoundingClientRect();
		if (rect === void 0) return {
			width: 0,
			height: 0,
			left: 0,
			top: 0
		};
		return {
			width: rect.width,
			height: rect.height,
			left: rect.left,
			top: rect.top
		};
	}, []);
	const readFabPosition = (0, react.useCallback)(() => {
		const box = fabBox();
		return {
			left: box.left,
			top: box.top
		};
	}, [fabBox]);
	/** Store a placement the user made. Only a deliberate move reaches this. */
	const commitPosition = (0, react.useCallback)((next) => {
		setPosition(next);
		writeStoredFabPosition(positionStorage, next);
	}, [positionStorage]);
	/**
	* Whether the panel was open when the current gesture started.
	*
	* Captured on press, because by the time the gesture ends the drag has already
	* closed it. Reading `open` at release would always say "closed" and the panel
	* would never reopen after a move.
	*/
	const openAtPress = (0, react.useRef)(false);
	const notePress = (0, react.useCallback)(() => {
		openAtPress.current = controller.getSnapshot();
	}, [controller]);
	const drag = useFabDrag(readFabPosition, {
		onDragStart: () => {
			if (open) controller.close();
		},
		onDragMove: (next) => {
			setPosition(next);
		},
		onDragEnd: (next, moved) => {
			if (moved <= 4) return;
			writeStoredFabPosition(positionStorage, next);
			if (openAtPress.current) controller.toggle();
		}
	});
	const [placement, setPlacement] = (0, react.useState)(void 0);
	(0, react.useLayoutEffect)(() => {
		if (!open) {
			setPlacement(void 0);
			return;
		}
		const panel = panelRef.current;
		if (panel === null) return;
		const updatePlacement = () => {
			const box = fabBox();
			const rect = panel.getBoundingClientRect();
			const next = resolvePanelPlacement({
				left: box.left,
				top: box.top,
				width: box.width,
				height: box.height
			}, {
				width: rect.width,
				height: rect.height
			}, viewport, 10, 12);
			setPlacement((prev) => prev !== void 0 && prev.left === next.left && prev.top === next.top ? prev : {
				left: next.left,
				top: next.top
			});
		};
		updatePlacement();
		if (typeof ResizeObserver !== "undefined") {
			const observer = new ResizeObserver(() => {
				updatePlacement();
			});
			observer.observe(panel);
			return () => observer.disconnect();
		}
	}, [
		open,
		position,
		viewport,
		fabBox
	]);
	const drawnPosition = (0, react.useMemo)(() => {
		if (position === void 0) return void 0;
		const box = fabBox();
		const size = box.width > 0 ? {
			width: box.width,
			height: box.height
		} : {
			width: 44,
			height: 44
		};
		return clampFabPosition(position, size, viewport, 8);
	}, [
		position,
		viewport,
		fabBox
	]);
	const resetPosition = () => {
		clearStoredFabPosition(positionStorage);
		setPosition(void 0);
	};
	const onFabKeyDown = (event) => {
		const direction = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		}[event.key];
		if (direction === void 0) return;
		event.preventDefault();
		const step = 8 * (event.shiftKey ? 2 : 1);
		const next = nudgeFabPosition(drawnPosition ?? readFabPosition(), direction[0] * step, direction[1] * step);
		commitPosition(next);
	};
	(0, react.useEffect)(() => {
		if (!open) return void 0;
		const onKeyDown = (event) => {
			if (event.key === "Escape") controller.close();
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [controller, open]);
	(0, react.useEffect)(() => {
		if (!open) return void 0;
		const onPointerDown = (event) => {
			const target = event.target;
			if (!(target instanceof Node)) return;
			if (panelRef.current?.contains(target) === true) return;
			if (fabRef.current?.contains(target) === true) return;
			controller.close();
		};
		document.addEventListener("pointerdown", onPointerDown);
		return () => document.removeEventListener("pointerdown", onPointerDown);
	}, [controller, open]);
	(0, react.useEffect)(() => {
		if (open) {
			wasOpen.current = true;
			panelRef.current?.focus();
			return;
		}
		if (wasOpen.current) {
			wasOpen.current = false;
			fabRef.current?.focus();
		}
	}, [open]);
	const [hovered, setHovered] = (0, react.useState)(false);
	const [fabFocused, setFabFocused] = (0, react.useState)(false);
	const tooltipRef = (0, react.useRef)(null);
	const [tooltipPlacement, setTooltipPlacement] = (0, react.useState)(void 0);
	const showTooltip = !open && !drag.dragging;
	const tooltipVisible = (hovered || fabFocused) && showTooltip;
	(0, react.useLayoutEffect)(() => {
		if (!showTooltip) {
			setTooltipPlacement(void 0);
			return;
		}
		const updateTooltipPlacement = () => {
			const box = fabBox();
			const rect = tooltipRef.current?.getBoundingClientRect();
			const tooltipSize = rect !== void 0 && rect.width > 0 ? {
				width: rect.width,
				height: rect.height
			} : {
				width: 175,
				height: 145
			};
			const next = resolvePanelPlacement({
				left: box.left,
				top: box.top,
				width: box.width,
				height: box.height
			}, tooltipSize, viewport, 10, 12);
			setTooltipPlacement((prev) => prev !== void 0 && prev.left === next.left && prev.top === next.top && prev.opensUp === next.opensUp ? prev : next);
		};
		updateTooltipPlacement();
	}, [
		showTooltip,
		viewport,
		fabBox,
		drawnPosition
	]);
	const clamped = drawnPosition;
	const fabStyle = clamped === void 0 ? void 0 : {
		left: `${clamped.left}px`,
		top: `${clamped.top}px`,
		right: "auto",
		bottom: "auto"
	};
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(UnreadStatusContext.Provider, {
		value: statusMap,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: PANEL_CSS }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				ref: fabRef,
				type: "button",
				className: drag.dragging ? "status-board__fab status-board__fab--dragging" : "status-board__fab",
				style: fabStyle,
				"aria-label": aria,
				"aria-expanded": open,
				"aria-controls": open ? panelId : void 0,
				title: aria,
				"data-dragging": drag.dragging ? "true" : "false",
				onPointerEnter: () => setHovered(true),
				onPointerLeave: () => setHovered(false),
				onFocus: () => setFabFocused(true),
				onBlur: () => setFabFocused(false),
				onPointerDown: (event) => {
					notePress();
					drag.onPointerDown(event);
				},
				onPointerMove: drag.onPointerMove,
				onPointerUp: drag.onPointerUp,
				onPointerCancel: drag.onPointerCancel,
				onKeyDown: onFabKeyDown,
				onClick: () => {
					if (drag.shouldIgnoreClick()) return;
					controller.toggle();
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					className: "status-board__fab-svg",
					viewBox: "0 0 44 44",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							className: "status-board__fab-backdrop",
							cx: "22",
							cy: "22",
							r: "14"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							className: "status-board__fab-track",
							cx: "22",
							cy: "22",
							r: "17"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							className: "status-board__fab-seg status-board__fab-seg--decision",
							cx: "22",
							cy: "22",
							r: "17",
							style: {
								strokeDasharray: donutArcs.decision.strokeDasharray,
								strokeDashoffset: `${donutArcs.decision.strokeDashoffset}px`,
								opacity: donutArcs.decision.opacity
							}
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							className: "status-board__fab-seg status-board__fab-seg--executing",
							cx: "22",
							cy: "22",
							r: "17",
							style: {
								strokeDasharray: donutArcs.executing.strokeDasharray,
								strokeDashoffset: `${donutArcs.executing.strokeDashoffset}px`,
								opacity: donutArcs.executing.opacity
							}
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							className: "status-board__fab-seg status-board__fab-seg--unread",
							cx: "22",
							cy: "22",
							r: "17",
							style: {
								strokeDasharray: donutArcs.unread.strokeDasharray,
								strokeDashoffset: `${donutArcs.unread.strokeDashoffset}px`,
								opacity: donutArcs.unread.opacity
							}
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							className: "status-board__fab-seg status-board__fab-seg--recent",
							cx: "22",
							cy: "22",
							r: "17",
							style: {
								strokeDasharray: donutArcs.recent.strokeDasharray,
								strokeDashoffset: `${donutArcs.recent.strokeDashoffset}px`,
								opacity: donutArcs.recent.opacity
							}
						})
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "status-board__fab-center",
					"aria-hidden": "true",
					children: centerText
				})]
			}),
			showTooltip ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: tooltipRef,
				className: "status-board__fab-tooltip",
				style: tooltipPlacement === void 0 ? {
					position: "fixed",
					opacity: 0,
					visibility: "hidden",
					pointerEvents: "none"
				} : {
					position: "fixed",
					left: `${tooltipPlacement.left}px`,
					top: `${tooltipPlacement.top}px`,
					right: "auto",
					bottom: "auto",
					opacity: tooltipVisible ? 1 : 0,
					visibility: tooltipVisible ? "visible" : "hidden",
					pointerEvents: tooltipVisible ? "auto" : "none"
				},
				"data-placement": tooltipPlacement?.opensUp === true ? "top" : "bottom",
				"data-visible": tooltipVisible ? "true" : "false",
				role: "tooltip",
				"aria-hidden": !tooltipVisible,
				onPointerEnter: () => setHovered(true),
				onPointerLeave: () => setHovered(false),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "status-board__fab-tooltip-head",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: translate("panel.shortTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: translate("summary.total", { total }) })]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "status-board__fab-tooltip-list",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "status-board__fab-row",
							"data-bucket": "decision",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "status-board__fab-group",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusMark, {
									bucket: "decision",
									variant: "folder",
									empty: counts.decision === 0
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: translate("bucket.decision") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "status-board__fab-count",
								"data-empty": counts.decision === 0,
								children: counts.decision
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "status-board__fab-row",
							"data-bucket": "executing",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "status-board__fab-group",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusMark, {
									bucket: "executing",
									variant: "folder",
									empty: counts.executing === 0
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: translate("bucket.executing") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "status-board__fab-count",
								"data-empty": counts.executing === 0,
								children: counts.executing
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "status-board__fab-row",
							"data-bucket": "unread",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "status-board__fab-group",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusMark, {
									bucket: "unread",
									variant: "folder",
									empty: unreadCount === 0
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: translate("bucket.unread") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "status-board__fab-count",
								"data-empty": unreadCount === 0,
								children: unreadCount
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "status-board__fab-row",
							"data-bucket": "recent",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "status-board__fab-group",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusMark, {
									bucket: "recent",
									variant: "folder",
									empty: recentCount === 0
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: translate("bucket.recent") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "status-board__fab-count",
								"data-empty": recentCount === 0,
								children: recentCount
							})]
						})
					]
				})]
			}) : null,
			open ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "status-board__overlay status-board__overlay--fab",
				id: panelId,
				role: "dialog",
				"aria-label": translate("panel.title"),
				ref: panelRef,
				tabIndex: -1,
				style: placement === void 0 ? void 0 : {
					left: `${placement.left}px`,
					top: `${placement.top}px`,
					right: "auto",
					bottom: "auto"
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "status-board__overlay-bar",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "status-board__overlay-heading",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "status-board__overlay-title",
								children: translate("panel.shortTitle")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "status-board__overlay-subtitle",
								children: translate("summary.total", { total })
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "status-board__overlay-reset",
							"aria-label": translate("action.resetPosition"),
							title: translate("action.resetPosition"),
							disabled: position === void 0,
							onClick: resetPosition,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
								viewBox: "0 0 24 24",
								fill: "none",
								stroke: "currentColor",
								strokeWidth: 2.2,
								strokeLinecap: "round",
								strokeLinejoin: "round",
								"aria-hidden": "true",
								focusable: "false",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 5l10 10" }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M15 9.5V15h-5.5" }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M19 14v5h-5" })
								]
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "status-board__overlay-close",
							"aria-label": translate("action.close"),
							title: translate("action.close"),
							onClick: () => controller.close(),
							children: "×"
						})
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "status-board__overlay-body",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BoardPanel, {
						store,
						resolveNavigation,
						answerQuestion
					})
				})]
			}) : null
		]
	});
}
// src/shared/config.ts
/**
* Configuration resolution.
*
* The Loader validates the row's `Config` schema before activation, so this
* module only has to apply the same defaults for direct callers (tests, and
* the Client half's fallback when it cannot reach the Host). Values are
* clamped, not rejected: a hand-edited patch must never keep the panel from
* rendering.
* @module dsh-plugin-status-board/shared/config
*/
/** Hard bounds used by both the schema and the resolver. */
const CONFIG_LIMITS = {
	recentWindowHours: {
		min: 1,
		max: 720
	},
	maxRecent: {
		min: 1,
		max: 200
	}
};
/** Defaults documented in README.md and used when a field is absent. */
const CONFIG_DEFAULTS = {
	recentWindowHours: 168,
	maxRecent: 20,
	defaultCollapsed: "recent",
	showEmptyBuckets: true
};
/** Clamp an unknown number into an inclusive integer range. */
function clampInt(value, fallback, min, max) {
	if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
	const rounded = Math.trunc(value);
	if (rounded < min) return min;
	if (rounded > max) return max;
	return rounded;
}
/** Whether `value` names a board, `none`, or `all`. */
function isCollapseMode(value) {
	return value === "none" || value === "all" || typeof value === "string" && BUCKET_IDS.includes(value);
}
/**
* Apply defaults and bounds to a raw configuration object.
*
* @param raw - the row's `config` (may be `undefined` when the Loader supplies
*   no configuration at all).
* @returns a complete, immutable configuration.
*/
function resolveConfig(raw) {
	return {
		recentWindowHours: clampInt(raw?.recentWindowHours, CONFIG_DEFAULTS.recentWindowHours, CONFIG_LIMITS.recentWindowHours.min, CONFIG_LIMITS.recentWindowHours.max),
		maxRecent: clampInt(raw?.maxRecent, CONFIG_DEFAULTS.maxRecent, CONFIG_LIMITS.maxRecent.min, CONFIG_LIMITS.maxRecent.max),
		defaultCollapsed: isCollapseMode(raw?.defaultCollapsed) ? raw.defaultCollapsed : CONFIG_DEFAULTS.defaultCollapsed,
		showEmptyBuckets: typeof raw?.showEmptyBuckets === "boolean" ? raw.showEmptyBuckets : CONFIG_DEFAULTS.showEmptyBuckets
	};
}
const STATUS_BOARD_TURN_COMPLETION = "statusBoardTurnCompletion";
// src/client/session-source.ts
/**
* Whether the timed-question projection has a pending human answer.
*
* Only `userQuestions.active` counts. A team board's `pending` task must not:
* those rows are the team's work items, they stay `pending` in the log of a
* finished session forever, and no field marks one as waiting for the user.
* Treating them as decisions was the defect that pinned a six-day-old completed
* session to the decision board.
*/
function isAwaitingDecision(projection) {
	const active = projection?.values?.userQuestions?.active;
	return Array.isArray(active) && active.length > 0;
}
/** Narrow an unknown value to a string, trimming nothing. */
function stringOf(value) {
	return typeof value === "string" && value.length > 0 ? value : void 0;
}
/** Whether a value is a plain record. */
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
/** The DSH composer offers continuation only before new input takes over. */
function canContinueManually(projection) {
	const failure = projection?.values?.conversationContinuation;
	if (typeof failure !== "number" || !Number.isSafeInteger(failure) || failure < 0) return false;
	const inbox = projection?.values?.inbox;
	if (!isRecord(inbox)) return true;
	const nextTurn = inbox["next-turn"];
	if (Array.isArray(nextTurn) && nextTurn.length > 0) return false;
	const nextStep = inbox["next-step"];
	return !Array.isArray(nextStep) || !nextStep.some((message) => isRecord(message) && isRecord(message.source) && message.source.kind === "user");
}
/** Read the selectable options of one question, dropping malformed entries. */
function optionsOf(value) {
	if (!Array.isArray(value)) return void 0;
	const options = [];
	for (const candidate of value) {
		if (!isRecord(candidate)) continue;
		const label = stringOf(candidate.label);
		if (label === void 0) continue;
		const description = stringOf(candidate.description);
		options.push({
			label,
			...description === void 0 ? {} : { description }
		});
	}
	return options.length === 0 ? void 0 : options;
}
/** Read one question, or `undefined` when it cannot be rendered. */
function questionOf(value) {
	if (!isRecord(value)) return void 0;
	const id = stringOf(value.id);
	const question = stringOf(value.question);
	if (id === void 0 || question === void 0) return void 0;
	const detail = stringOf(value.detail);
	const header = stringOf(value.header);
	const options = optionsOf(value.options);
	const multiSelect = typeof value.multiSelect === "boolean" ? value.multiSelect : void 0;
	return {
		id,
		question,
		...detail === void 0 ? {} : { detail },
		...header === void 0 ? {} : { header },
		...options === void 0 ? {} : { options },
		...multiSelect === void 0 ? {} : { multiSelect }
	};
}
/**
* Reduce the `userQuestions` projection into renderable question calls.
*
* The wire value is narrowed instead of trusted: an older Host, a proxy, or a
* future schema can hand the board anything, and a malformed question must not
* take down the row. An entry missing its call id, state, or every renderable
* question is skipped; callers keep the raw `isAwaitingDecision` check for
* classification so a malformed-but-present call still lands on the decision
* board (and can be opened in the session) instead of silently disappearing.
*/
function questionsOf(projection) {
	const active = projection?.values?.userQuestions?.active;
	if (!Array.isArray(active)) return [];
	const calls = [];
	for (const candidate of active) {
		if (!isRecord(candidate)) continue;
		const callId = stringOf(candidate.callId);
		const state = candidate.state === "open" || candidate.state === "continued" ? candidate.state : void 0;
		if (callId === void 0 || state === void 0 || !Array.isArray(candidate.questions)) continue;
		const questions = [];
		for (const item of candidate.questions) {
			const question = questionOf(item);
			if (question !== void 0) questions.push(question);
		}
		if (questions.length > 0) calls.push({
			callId,
			questions,
			state
		});
	}
	return calls;
}
/** Whether a summary describes a subagent child rather than a top-level session. */
function isSubagentChild(summary) {
	return summary.origin === "subagent" || typeof summary.parentId === "string" && summary.parentId.length > 0;
}
/** Pick the first non-blank title, falling back to the id. */
function titleOf(summary, id) {
	for (const candidate of [summary.displayTitle, summary.title]) if (typeof candidate === "string") {
		const trimmed = candidate.trim();
		if (trimmed.length > 0) return trimmed;
	}
	return id;
}
/** Pick the newest timestamp the summary carries, or `0` when it carries none. */
function lastActivityOf(summary) {
	for (const candidate of [summary.lastActivityAt, summary.updatedAt]) if (typeof candidate === "number" && Number.isFinite(candidate) && candidate > 0) return candidate;
	return 0;
}
/**
* Resolve the projection values for one row.
*
* Row projections provide the question card. Use the resident store's turn,
* continuation and inbox values when it has them, including cleared values.
*/
function projectionOf(summary, id, list) {
	const row = summary.projectionValues;
	const resident = list?.projectionsBySession?.[id];
	if (row === void 0) return resident;
	if (resident?.values === void 0) return { values: row };
	return { values: {
		...row,
		...resident.values,
		userQuestions: row.userQuestions ?? resident.values.userQuestions
	} };
}
/**
* Turn a session-list snapshot into the classifier's input.
*
* Skipped rows, each for a reason the board's question demands:
* - subagent children — their work is already reflected on the parent, and the
*   board answers "which of my conversations needs me", not "which fragment is
*   busy";
* - blank sessions that never exchanged a message — they have no state to
*   report, and their default title (the workspace name) reads as a phantom row.
*
* @param list - the snapshot (may be `undefined` before the first publication).
* @param pendingInteractions - sessions with a published human interaction.
* @param pendingKey - the same interaction's stable identity when available.
* @returns one signal per visible top-level session, in snapshot order.
*/
function collectSessionSignals(list, pendingInteractions, pendingKey) {
	const byId = list?.byId;
	if (byId === void 0) return [];
	const signals = [];
	const seen = /* @__PURE__ */ new Set();
	for (const summary of Object.values(byId)) {
		if (typeof summary !== "object" || summary === null) continue;
		if (typeof summary.id !== "string" || summary.id.length === 0) continue;
		if (seen.has(summary.id)) continue;
		if (isSubagentChild(summary)) continue;
		if (summary.blank === true) continue;
		seen.add(summary.id);
		const projection = projectionOf(summary, summary.id, list);
		const questions = questionsOf(projection);
		const running = summary.running === true;
		const retention = summary.retainedBy;
		const retainedByMainView = typeof retention === "object" && retention !== null ? (retention.mainView ?? 0) > 0 : void 0;
		const needsTurnAttention = projection?.values?.["statusBoardTurnAttention"] ?? canContinueManually(projection);
		const completedTurn = projection?.values?.[STATUS_BOARD_TURN_COMPLETION];
		const decisionKeys = questions.map((question) => `question:${question.callId}`);
		const liveKey = pendingKey?.(summary.id);
		if (liveKey !== void 0 && !decisionKeys.includes(liveKey)) decisionKeys.push(liveKey);
		const continuation = projection?.values?.conversationContinuation;
		if (!running && needsTurnAttention && typeof continuation === "number" && Number.isSafeInteger(continuation) && continuation >= 0) decisionKeys.push(`continuation:${continuation}`);
		signals.push({
			id: summary.id,
			title: titleOf(summary, summary.id),
			workspacePath: typeof summary.cwd === "string" && summary.cwd.length > 0 ? summary.cwd : void 0,
			running,
			...retainedByMainView === void 0 ? {} : { retainedByMainView },
			awaitingDecision: isAwaitingDecision(projection) || pendingInteractions?.has(summary.id) === true || !running && needsTurnAttention,
			...decisionKeys.length === 0 ? {} : { decisionKeys },
			...completedTurn === null || typeof completedTurn === "number" && Number.isSafeInteger(completedTurn) && completedTurn >= 0 ? { completedTurn } : {},
			...questions.length === 0 ? {} : { questions },
			lastActivityAt: lastActivityOf(summary)
		});
	}
	return signals;
}
// src/client/store.ts
/**
* The Client half's state container.
*
* It is a small external store (`getSnapshot` + `subscribe`) so the view can
* use `useSyncExternalStore` and re-render only when something actually
* changed. Three inputs feed it:
*
* - the Harness session list (subscribed, the only live input),
* - the Host-published configuration (fetched once, then fixed for the page),
* - the user's collapse choices (persisted in `localStorage`).
*
* The store owns no polling: the Harness already publishes the session list, so
* the board re-derives on each legitimate snapshot change. (The view refreshes
* its relative timestamps locally; see `Panel.tsx`.)
* @module dsh-plugin-status-board/client/store
*/
/** Persistence key; versioned so a future shape change can ignore old data. */
const COLLAPSE_STORAGE_KEY = "dsh-plugin-status-board.collapse.v1";
/**
* Read a persisted collapse state.
*
* Only a complete, well-typed record is accepted; anything else (older shape,
* corrupted JSON, a board added later) falls back to `undefined` so the
* configured default applies instead of an arbitrary partial state.
*/
function parseCollapse(raw) {
	if (raw === null) return void 0;
	let parsed;
	try {
		parsed = JSON.parse(raw);
	} catch {
		return;
	}
	if (typeof parsed !== "object" || parsed === null) return void 0;
	const record = parsed;
	const state = {};
	for (const id of BUCKET_IDS) {
		const value = record[id];
		if (typeof value !== "boolean") return void 0;
		state[id] = value;
	}
	return {
		decision: state.decision ?? false,
		executing: state.executing ?? false,
		recent: state.recent ?? false
	};
}
/** Serialize a collapse state for persistence. */
function serializeCollapse(state) {
	return JSON.stringify({
		decision: state.decision,
		executing: state.executing,
		recent: state.recent
	});
}
/**
* Narrow an untrusted JSON value into a `StatusBoardConfig`.
*
* The Host is not an adversarial party, but it can be an *older or newer*
* build, and a proxy can answer in its place. Unknown keys are dropped and
* wrong-typed values are omitted, so `resolveConfig` then applies its own
* defaults and bounds instead of receiving `as never` nonsense.
*/
function toStatusBoardConfig(value) {
	if (typeof value !== "object" || value === null) return void 0;
	const record = value;
	const config = {};
	if (typeof record.recentWindowHours === "number") config.recentWindowHours = record.recentWindowHours;
	if (typeof record.maxRecent === "number") config.maxRecent = record.maxRecent;
	if (isCollapseMode(record.defaultCollapsed)) config.defaultCollapsed = record.defaultCollapsed;
	if (typeof record.showEmptyBuckets === "boolean") config.showEmptyBuckets = record.showEmptyBuckets;
	return config;
}
/**
* Fetch the Host-published configuration.
*
* Every failure path is a fallback, never an exception: the panel must render on
* a deployment whose Host half is absent (installed but disabled), on a
* non-browser host, or while the web server is still starting.
*
* @param fetchImpl - the browser `fetch`.
* @param timeoutMs - bound on the request so a hung server cannot block paint.
*/
async function loadPublishedConfig(fetchImpl, timeoutMs = 1500) {
	if (typeof fetchImpl !== "function") return void 0;
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	try {
		const response = await fetchImpl(STATUS_BOARD_CONFIG_PATH, {
			method: "GET",
			headers: { accept: "application/json" },
			signal: controller.signal,
			credentials: "same-origin"
		});
		if (!response.ok) return void 0;
		const payload = await response.json();
		if (payload.marker !== "dsh-plugin-status-board") return void 0;
		return resolveConfig(toStatusBoardConfig(payload.config));
	} catch {
		return;
	} finally {
		clearTimeout(timer);
	}
}
/**
* Resolve the initial collapse state: a stored user choice wins, otherwise the
* configured default applies.
*/
function initialState(config, storage) {
	return readStoredCollapse(storage) ?? resolveCollapse(config.defaultCollapsed);
}
/** Read the persisted collapse state, tolerating unavailable or throwing storage. */
function readStoredCollapse(storage) {
	if (storage === void 0) return void 0;
	try {
		return parseCollapse(storage.getItem(COLLAPSE_STORAGE_KEY));
	} catch {
		return;
	}
}
/**
* Create the store.
*
* @param options - the services and seams the store may use.
* @returns a store the view can subscribe to.
*/
function createBoardStore(options) {
	const listeners = /* @__PURE__ */ new Set();
	const now = options.now ?? (() => Date.now());
	const storage = options.storage;
	let config = resolveConfig(void 0);
	let collapse = initialState(config, storage);
	/** True once the user has expressed a preference this page load. */
	let userTouched = readStoredCollapse(storage) !== void 0;
	let disposed = false;
	let state = compute();
	const disposers = [];
	/** Build the current state from every input. */
	function compute() {
		const list = options.sessions?.list?.getSnapshot();
		const pendingInteractions = options.pendingInteractions?.getSnapshot();
		const signals = collectSessionSignals(list, pendingInteractions, (id) => options.pendingInteractions?.getKey?.(id));
		return {
			board: buildBoard(signals, config, now()),
			sessions: signals,
			collapse,
			config,
			status: statusOf(list),
			locale: pickLocale(options.locale?.getSnapshot().active)
		};
	}
	/** Derive the data state from the session-list phase. */
	function statusOf(list) {
		if (options.sessions?.list === void 0 || list === void 0) return "error";
		return list.phase === "pending" ? "loading" : "ready";
	}
	/** Rebuild the immutable state and notify subscribers when it changed. */
	function recompute() {
		if (disposed) return;
		const next = compute();
		if (sameState(state, next)) return;
		state = next;
		for (const listener of listeners) listener();
	}
	const sessionList = options.sessions?.list;
	if (sessionList !== void 0) disposers.push(sessionList.subscribe(() => recompute()));
	if (options.pendingInteractions !== void 0) disposers.push(options.pendingInteractions.subscribe(() => recompute()));
	if (options.locale !== void 0) disposers.push(options.locale.subscribe(() => recompute()));
	const loadConfig = options.loadConfig ?? (() => loadPublishedConfig(globalThis.fetch));
	/** Fetch the configuration once and fold it into the state. */
	function syncConfig() {
		loadConfig().then((published) => {
			if (disposed || published === void 0) return;
			config = published;
			if (!userTouched) collapse = resolveCollapse(published.defaultCollapsed);
			recompute();
		}).catch(() => {});
	}
	syncConfig();
	return {
		getSnapshot: () => state,
		subscribe(listener) {
			if (disposed) return () => {};
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		toggle(id) {
			if (disposed) return;
			userTouched = true;
			collapse = toggleCollapse(collapse, id);
			if (storage !== void 0) try {
				storage.setItem(COLLAPSE_STORAGE_KEY, serializeCollapse(collapse));
			} catch {}
			recompute();
		},
		dispose() {
			if (disposed) return;
			disposed = true;
			listeners.clear();
			for (const disposer of disposers) disposer();
			disposers.length = 0;
		}
	};
}
/**
* Cheap structural comparison so an identical recompute does not re-render.
*
* Deliberately thorough: an earlier version short-circuited on the build
* timestamp (so two publications in the same millisecond compared equal and the
* change was dropped) and compared rows by id/title only (so a row's activity
* timestamp — which drives the relative-time text — never triggered a repaint).
*/
function sameState(left, right) {
	if (left.status !== right.status || left.locale !== right.locale) return false;
	if (left.config !== right.config) return false;
	if (left.sessions.length !== right.sessions.length) return false;
	for (const [index, session] of left.sessions.entries()) {
		const next = right.sessions[index];
		if (!next || session.id !== next.id || session.title !== next.title || session.running !== next.running || session.awaitingDecision !== next.awaitingDecision || session.retainedByMainView !== next.retainedByMainView || session.completedTurn !== next.completedTurn || JSON.stringify(session.decisionKeys) !== JSON.stringify(next.decisionKeys)) return false;
	}
	for (const id of BUCKET_IDS) {
		if (left.collapse[id] !== right.collapse[id]) return false;
		if (left.board.counts[id] !== right.board.counts[id]) return false;
	}
	for (let index = 0; index < left.board.buckets.length; index += 1) {
		const leftBoard = left.board.buckets[index];
		const rightBoard = right.board.buckets[index];
		if (leftBoard === void 0 || rightBoard === void 0) return false;
		if (leftBoard.truncated !== rightBoard.truncated) return false;
		if (leftBoard.entries.length !== rightBoard.entries.length) return false;
		for (let row = 0; row < leftBoard.entries.length; row += 1) {
			const a = leftBoard.entries[row];
			const b = rightBoard.entries[row];
			if (a === void 0 || b === void 0) return false;
			if (a.id !== b.id) return false;
			if (a.title !== b.title) return false;
			if (a.lastActivityAt !== b.lastActivityAt) return false;
			if (a.workspacePath !== b.workspacePath) return false;
			if (JSON.stringify(a.questions) !== JSON.stringify(b.questions)) return false;
		}
	}
	return true;
}
// src/client/pending-interactions.ts
function interactionKey(interaction) {
	if ((interaction.kind === "question" || interaction.kind === "plan-review") && typeof interaction.callId === "string" && interaction.callId.length > 0) return `question:${interaction.callId}`;
	return typeof interaction.key === "string" && interaction.key.length > 0 ? `interaction:${interaction.key}` : void 0;
}
/** Adapt the optional UI Session service to the board's decision input. */
function createPendingInteractionSource() {
	const empty = /* @__PURE__ */ new Set();
	const listeners = /* @__PURE__ */ new Set();
	let snapshot = empty;
	let keys = /* @__PURE__ */ new Map();
	function publish(next) {
		if (keys.size === next.size && [...next].every(([id, key]) => keys.has(id) && keys.get(id) === key)) return;
		keys = next;
		snapshot = next.size === 0 ? empty : new Set(next.keys());
		for (const listener of listeners) listener();
	}
	function follow(source, interactionOf) {
		const refresh = () => {
			const pending = /* @__PURE__ */ new Map();
			for (const [id, value] of source.getSnapshot()) {
				const interaction = interactionOf(value);
				if (typeof interaction?.kind === "string" && interaction.kind.length > 0) pending.set(id, interactionKey(interaction));
			}
			publish(pending);
		};
		const unsubscribe = source.subscribe(refresh);
		refresh();
		return () => {
			unsubscribe();
			publish(/* @__PURE__ */ new Map());
		};
	}
	return {
		face: {
			getSnapshot: () => snapshot,
			getKey: (sessionId) => keys.get(sessionId),
			subscribe(listener) {
				listeners.add(listener);
				return () => {
					listeners.delete(listener);
				};
			}
		},
		connect(uiSession) {
			if (uiSession?.pendingInteractions !== void 0) return follow(uiSession.pendingInteractions, (interaction) => interaction);
			if (uiSession?.sessionStatus !== void 0) return follow(uiSession.sessionStatus, (status) => status.pendingInteraction);
		}
	};
}
// src/client/NotificationSettings.tsx
const KINDS = ["decision", "completed"];
const SETTINGS_CSS = String.raw`
.status-board-notifications {
  box-sizing: border-box;
  width: 100%;
  max-width: 720px;
  min-width: 0;
  color: var(--dsw-alias-label-primary);
}
.status-board-notifications__header { margin-bottom: 16px; }
.status-board-notifications__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
}
.status-board-notifications__hint {
  margin: 4px 0 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}
.status-board-notifications__section {
  padding: 14px 0;
  border-top: 1px solid var(--dsw-alias-border-l2);
}
.status-board-notifications__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
}
.status-board-notifications__row > :last-child { flex-shrink: 0; }
.status-board-notifications__label {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
}
.status-board-notifications__options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin-top: 12px;
}
.status-board-notifications__sound {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 28px;
  font-size: 13px;
  color: var(--dsw-alias-label-secondary);
}
.status-board-notifications__result[data-status="sent"] { color: var(--dsw-alias-state-success-primary); }
.status-board-notifications__result[data-status="denied"],
.status-board-notifications__result[data-status="unavailable"] { color: var(--dsw-alias-state-error-primary); }
.status-board-notifications__switch {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  width: 34px;
  height: 20px;
  padding: 2px;
  border: 1px solid transparent;
  border-radius: 20px;
  background: var(--dsw-alias-bg-layer-3);
  cursor: pointer;
}
.status-board-notifications__switch > span {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--dsw-alias-bg-layer-1);
}
.status-board-notifications__switch[aria-checked="true"] {
  justify-content: flex-end;
  background: var(--dsw-alias-state-business-primary);
}
.status-board-notifications__button {
  min-height: 28px;
  padding: 2px 10px;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: inherit;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.status-board-notifications__switch:disabled,
.status-board-notifications__button:disabled { opacity: .5; cursor: default; }
.status-board-notifications__switch:focus-visible,
.status-board-notifications__button:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
`;
function FallbackSwitch({ checked, disabled, label, onChange }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
		className: "status-board-notifications__switch",
		type: "button",
		role: "switch",
		"aria-label": label,
		"aria-checked": checked,
		disabled,
		onClick: () => onChange(!checked),
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { "aria-hidden": "true" })
	});
}
function FallbackButton({ children, "aria-label": label, disabled, onClick }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
		className: "status-board-notifications__button",
		type: "button",
		"aria-label": label,
		disabled,
		onClick,
		children
	});
}
/** Share the view between the bundle pane and the dedicated settings section. */
function NotificationSettings({ preferences, store, controls, standalone }) {
	const settings = (0, react.useSyncExternalStore)(preferences.subscribe, preferences.getSnapshot, preferences.getSnapshot);
	const { locale } = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
	const t = createTranslate(locale);
	const titleId = (0, react.useId)();
	const [permission, setPermission] = (0, react.useState)(getNotificationPermission);
	const [activity, setActivity] = (0, react.useState)(readNoticeActivity);
	const [result, setResult] = (0, react.useState)();
	const [action, setAction] = (0, react.useState)();
	const badgeSupported = supportsAppBadge();
	const desktop = isDesktopApp();
	const Switch = controls?.Switch ?? FallbackSwitch;
	const Button = controls?.Button ?? FallbackButton;
	(0, react.useEffect)(() => {
		const refreshPermission = () => {
			setPermission(getNotificationPermission());
			setActivity(readNoticeActivity());
		};
		window.addEventListener("focus", refreshPermission);
		document.addEventListener("visibilitychange", refreshPermission);
		return () => {
			window.removeEventListener("focus", refreshPermission);
			document.removeEventListener("visibilitychange", refreshPermission);
		};
	}, []);
	async function handleNotificationAction(kind) {
		const current = getNotificationPermission();
		if (current === "unavailable") return;
		setAction(kind ?? "enable");
		setResult(void 0);
		try {
			const updated = current === "default" ? await Notification.requestPermission() : current;
			setPermission(updated);
			if (kind === void 0 || updated !== "granted") return;
			const sound = kind === "decision" ? settings.decisionSound : settings.completedSound;
			const triggered = showNotification(t(`notification.${kind}`), {
				body: t("notification.testBody"),
				silent: !sound
			}, () => {
				requestDesktopFocus();
			});
			setResult({
				kind,
				status: triggered ? "sent" : "unavailable"
			});
		} catch {
			setResult({
				...kind === void 0 ? {} : { kind },
				status: "unavailable"
			});
		} finally {
			setAction(void 0);
		}
	}
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
		className: "status-board-notifications",
		"aria-labelledby": titleId,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: SETTINGS_CSS }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
				className: "status-board-notifications__header",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
						className: "status-board-notifications__title",
						id: titleId,
						children: t(standalone ? "panel.title" : "notification.settings")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "status-board-notifications__hint",
						children: t("notification.help")
					}),
					permission === "default" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "status-board-notifications__row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "status-board-notifications__hint",
							role: "status",
							children: t("notification.permissionRequired")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
							"aria-label": t("notification.enable"),
							size: "sm",
							variant: "ghost",
							disabled: action !== void 0,
							onClick: () => {
								handleNotificationAction();
							},
							children: t("notification.enable")
						})]
					}),
					(permission === "denied" || permission === "unavailable") && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "status-board-notifications__hint",
						role: "status",
						children: t(`notification.${permission}`)
					}),
					result?.kind === void 0 && result?.status === "unavailable" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "status-board-notifications__hint",
						role: "status",
						children: t("notification.unavailable")
					}),
					activity !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						className: "status-board-notifications__hint status-board-notifications__result",
						"data-status": activity.ok ? "sent" : "denied",
						role: "status",
						children: [t("notification.lastClick", { time: new Date(activity.at).toLocaleTimeString() }), activity.ok || activity.error === void 0 ? "" : ` ${t("notification.lastClickFailed", { message: activity.error })}`]
					})
				]
			}),
			KINDS.map((kind) => {
				const sound = kind === "decision" ? "decisionSound" : "completedSound";
				const label = t(`notification.${kind}`);
				const sectionId = titleId + "-" + kind;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
					className: "status-board-notifications__section",
					"aria-labelledby": sectionId,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "status-board-notifications__row",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
								className: "status-board-notifications__label",
								id: sectionId,
								children: label
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "status-board-notifications__hint",
								children: t(`notification.${kind}Description`)
							})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
								label,
								checked: settings[kind],
								onChange: (checked) => preferences.set(kind, checked)
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "status-board-notifications__options",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "status-board-notifications__sound",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("notification.soundLabel") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
									label: t("notification.sound", { kind: label }),
									checked: settings[sound],
									disabled: !settings[kind],
									onChange: (checked) => preferences.set(sound, checked)
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								"aria-label": t("notification.test", { kind: label }),
								size: "sm",
								variant: "ghost",
								disabled: permission === "denied" || permission === "unavailable" || action !== void 0,
								onClick: () => {
									handleNotificationAction(kind);
								},
								children: t(action === kind ? "notification.testing" : "notification.sendTest")
							})]
						}),
						result?.kind === kind && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "status-board-notifications__hint status-board-notifications__result",
							"data-status": result.status,
							role: "status",
							children: t(`notification.${result.status}`)
						})
					]
				}, kind);
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "status-board-notifications__section status-board-notifications__row",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
					className: "status-board-notifications__label",
					children: t("notification.returnOnActivate")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "status-board-notifications__hint",
					children: t(desktop ? "notification.returnOnActivateDescription" : "notification.returnOnActivateUnavailable")
				})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
					label: t("notification.returnOnActivate"),
					checked: desktop && settings.returnOnActivate,
					disabled: !desktop,
					onChange: (checked) => preferences.set("returnOnActivate", checked)
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "status-board-notifications__section status-board-notifications__row",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
					className: "status-board-notifications__label",
					children: t("notification.badge")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "status-board-notifications__hint",
					children: t(badgeSupported ? "notification.badgeDescription" : "notification.badgeUnavailable")
				})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
					label: t("notification.badge"),
					checked: badgeSupported && settings.badge,
					disabled: !badgeSupported,
					onChange: (checked) => preferences.set("badge", checked)
				})]
			})
		]
	});
}
/** Keep the installed web app icon in sync on platforms with an app badge API. */
function NotificationBadge({ preferences, store, useSessionStatus, hiddenCompletion }) {
	const settings = (0, react.useSyncExternalStore)(preferences.subscribe, preferences.getSnapshot, preferences.getSnapshot);
	const { sessions } = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
	const statuses = useSessionStatusMap(useSessionStatus, hiddenCompletion);
	const count = sessions.filter((session) => session.awaitingDecision || isCompletionUnread(statuses, session.id)).length;
	const ownsBadge = (0, react.useRef)(false);
	(0, react.useEffect)(() => {
		if (!supportsAppBadge()) return;
		if (settings.badge && count > 0) {
			writeAppBadge(count);
			ownsBadge.current = true;
		} else if (ownsBadge.current) {
			writeAppBadge(0);
			ownsBadge.current = false;
		}
	}, [settings.badge, count]);
	(0, react.useEffect)(() => () => {
		if (ownsBadge.current) writeAppBadge(0);
	}, []);
	return null;
}
// src/client/index.tsx
/**
* Client half of dsh-plugin-status-board.
*
* It contributes two entry surfaces to the Harness Web UI:
*
* 1. A **sidebar row** in `sidebar.panellist`. Clicking it expands a real,
*    inline navigation tree under the row (3 status folders, then sessions).
*    The row's framework click is captured so it does not select a main column;
*    the tree is portaled into the sidebar's `nav` because the slot gives the
*    plugin only the row's icon cell.
* 2. A **floating button** in `shell.overlay`. Clicking it opens the current
*    board as a popover: filter, 3 boards, and — when the composition exposes
*    the user-questions Remote — an inline L2 question card for continued
*    questions.
*
* Both surfaces share one store. The tree is navigation only; approval and
* answer controls stay in the floating board (entry ②) or the session itself.
*
* Data comes from the Harness's own session list (`ctx.sessions.list`): the
* framework already publishes it, so this half subscribes instead of polling.
* Live human interactions, including approvals, are also read from the Session
* UI and merged into the same store.
* Configuration comes from the Host half's read-only route; when that route is
* unreachable the board renders with the documented defaults.
*
* `inject` is a HARD dependency list. `ctx.slots`, `ctx.sessions` and
* `ctx.locale` are shipped by the web profile, and declaring them makes Cordis
* hold activation until all three exist — reading them through `ctx.get` at
* apply time would race the module graph and could permanently bind
* `undefined`. `uiWorkspace` is deliberately NOT in the list: it is optional,
* and its absence only removes the rows' "open" affordance.
* @module dsh-plugin-status-board/client
*/
/**
* Services the Client half requires; Cordis waits for all of them.
*
* `uiWorkspace` is deliberately NOT here: it is optional, and its absence only
* removes the rows' "open" affordance (see `resolveNavigation`).
*/
const inject = [
	"slots",
	"sessions",
	"locale"
];
/**
* Read the browser's `localStorage` without assuming it is available.
*
* A probe write decides availability: some embeddings expose the object but
* throw on `setItem` (private mode, blocked third-party storage), and a failure
* at first toggle would otherwise lose the click.
*/
function browserStorage() {
	try {
		const storage = globalThis.localStorage;
		if (storage === void 0 || storage === null) return void 0;
		const probe = "__dsh_status_board_probe__";
		storage.setItem(probe, "1");
		storage.removeItem(probe);
		return storage;
	} catch {
		return;
	}
}
/**
* Flatten a nested locale file into the flat dictionary the Harness locale
* service stores (its `register(ns, locale, dict)` takes `Record<string, string>`;
* the JSON resources stay nested for readability and for the Plugin Manager's
* `meta.*` lookup).
*/
function flattenDictionary(value, prefix = "") {
	const out = {};
	if (typeof value !== "object" || value === null) return out;
	for (const [key, child] of Object.entries(value)) {
		const path = prefix === "" ? key : `${prefix}.${key}`;
		if (typeof child === "string") out[path] = child;
		else if (typeof child === "object" && child !== null) Object.assign(out, flattenDictionary(child, path));
	}
	return out;
}
/**
* Activate the Client half.
*
* @param ctx - the Cordis client context.
*/
function apply(ctx, getNotificationControls) {
	ctx.effect(() => {
		const offZh = ctx.locale.register(LOCALE_NAMESPACE, "zh", flattenDictionary(zh_default));
		const offEn = ctx.locale.register(LOCALE_NAMESPACE, "en", flattenDictionary(en_default));
		return () => {
			offZh();
			offEn();
		};
	}, "status-board: dictionaries");
	const storage = browserStorage();
	const pendingInteractions = createPendingInteractionSource();
	const store = createBoardStore({
		sessions: ctx.sessions,
		locale: ctx.locale,
		pendingInteractions: pendingInteractions.face,
		...storage !== void 0 ? { storage } : {},
		loadConfig: () => loadPublishedConfig(globalThis.fetch)
	});
	ctx.effect(() => () => store.dispose(), "status-board: store");
	const hiddenCompletion = createHiddenCompletionSource(store);
	ctx.effect(() => hiddenCompletion.start(), "status-board: hidden completions");
	ctx.inject(["layout"], (layoutCtx) => {
		const panel = layoutCtx.get("layout")?.panelInfo;
		if (typeof panel?.getSnapshot !== "function" || typeof panel.subscribe !== "function") return;
		layoutCtx.effect(() => hiddenCompletion.connectPanel(panel), "status-board: visible panel");
	}, "status-board: layout");
	const resolveNavigation = () => {
		const navigation = ctx.get("uiWorkspace");
		if (typeof navigation?.openSession !== "function") return void 0;
		return (sessionId) => navigation.openSession(sessionId);
	};
	const preferences = createNotificationPreferences(storage);
	ctx.effect(() => watchSessionNotifications(store, preferences, (id) => {
		resolveNavigation()?.(id);
	}, hiddenCompletion.isReplyViewHidden), "status-board: session notifications");
	const treeController = createOverlayController();
	const boardController = createOverlayController();
	const NavEntry = ({ size, useSessionStatus }) => (0, react.createElement)(BoardNavEntry, {
		tree: treeController,
		store,
		size,
		resolveNavigation,
		hiddenCompletion: hiddenCompletion.source,
		...useSessionStatus === void 0 ? {} : { useSessionStatus }
	});
	const navLabel = () => createTranslate(store.getSnapshot().locale)("panel.title");
	let answerApi;
	ctx.inject(["remote.userQuestions"], (answerCtx) => {
		answerApi = answerCtx.get("remote.userQuestions");
	}, "status-board: answer service");
	ctx.inject(["uiSession"], (uiSessionCtx) => {
		const uiSession = uiSessionCtx.get("uiSession");
		uiSessionCtx.effect(() => pendingInteractions.connect(uiSession), "status-board: pending interactions");
	}, "status-board: Session UI");
	const resolveAnswer = () => {
		const api = answerApi;
		if (api === void 0 || typeof api.answer !== "function") return void 0;
		const answer = api.answer.bind(api);
		return async (sessionId, callId, batch) => {
			const result = await answer(sessionId, callId, batch);
			if (!result.ok) throw new Error(result.error.message);
			if (!result.value) throw new Error("the question is no longer answerable");
		};
	};
	const Overlay = ({ useSessionStatus }) => (0, react.createElement)(react.Fragment, null, (0, react.createElement)(BoardOverlay, {
		controller: boardController,
		store,
		resolveNavigation,
		answerQuestion: resolveAnswer(),
		hiddenCompletion: hiddenCompletion.source,
		...useSessionStatus === void 0 ? {} : { useSessionStatus },
		...storage !== void 0 ? { positionStorage: storage } : {}
	}), (0, react.createElement)(NotificationBadge, {
		preferences,
		store,
		useSessionStatus,
		hiddenCompletion: hiddenCompletion.source
	}));
	const NotificationConfig = () => (0, react.createElement)(NotificationSettings, {
		preferences,
		store,
		controls: getNotificationControls?.()
	});
	const NotificationSection = () => (0, react.createElement)(NotificationSettings, {
		preferences,
		store,
		controls: getNotificationControls?.(),
		standalone: true
	});
	ctx.slots.inject("plugins.bundle.config", () => ctx.slots.register({
		name: "plugins.bundle.config",
		key: "dsh-plugin-status-board"
	}, NotificationConfig));
	ctx.slots.inject("settings.section", () => ctx.slots.register({
		name: "settings.section",
		id: "status-board-notifications",
		order: 30,
		label: navLabel
	}, NotificationSection));
	ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
		name: "sidebar.panellist",
		id: "status-board",
		order: 20,
		label: navLabel
	}, NavEntry));
	ctx.slots.inject("shell.overlay", () => ctx.slots.register({
		name: "shell.overlay",
		id: "status-board",
		order: 20
	}, Overlay));
}
exports.apply = apply;
exports.browserStorage = browserStorage;
exports.flattenDictionary = flattenDictionary;
exports.inject = inject;
    const applyClient = module.exports.apply;
    module.exports.apply = (ctx) => applyClient(ctx, () => {
      try {
        return require("@deepseek-ai/dsh-client-ui-primitives");
      } catch {
        return undefined;
      }
    });
    return module.exports;
  },
});
