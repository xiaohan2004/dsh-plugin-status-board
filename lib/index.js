import Schema from "@deepseek-ai/schemastery";
import { spawn } from "node:child_process";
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
/** Marker field so a stray reverse proxy response cannot pass as our payload. */
const STATUS_BOARD_CONFIG_MARKER = "dsh-plugin-status-board";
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
/** Marker field for the focus acknowledgement. */
const STATUS_BOARD_FOCUS_MARKER = "dsh-plugin-status-board.focus";
// src/window-focus.ts
/**
* Raise the DSH Desktop window after a notification click.
*
* Why this lives on the Host half
* ───────────────────────────────
* A renderer cannot bring an Electron window to the foreground. `window.focus()`
* asks the browser for focus, and Windows' foreground lock refuses a
* `SetForegroundWindow` from a process that did not receive the last input
* event — the toast click is delivered to the page over IPC, not as a window
* activation. The DSH Desktop shell exposes no focus channel to plugins
* (its main process only focuses itself for `dsh://open`, the tray icon, and a
* second launch), so the page has no way to ask for one.
*
* The Host half runs as a Node process whose parent is the Desktop shell's main
* process, so it can ask Windows to raise that process's main window. The
* helper is a short Windows PowerShell command:
*
* 1. find the shell's top-level window (largest Electron browser window of the
*    parent process, visible or hidden in the tray),
* 2. restore/show it when needed,
* 3. `AttachThreadInput` to the foreground thread before `SetForegroundWindow`
*    — the long-standing workaround for the foreground lock that a page's own
*    focus request runs into — with `SwitchToThisWindow` as a fallback.
*
* Everything is best-effort: a missing window, a policy that forbids
* PowerShell, or a non-Windows host returns `false` and the session still opens
* in the background exactly as before.
*
* The Client half only calls this from `dsh-app:` pages (the Desktop shell), so
* a browser deployment never reaches it.
* @module dsh-plugin-status-board/window-focus
*/
const POWERSHELL = "powershell.exe";
const DEFAULT_MIN_INTERVAL_MS = 750;
const DEFAULT_TIMEOUT_MS = 1e4;
const C_SHARP_CLASS = "DshStatusBoardWindowFocus";
/**
* Build the encoded Windows PowerShell command that raises `parentPid`'s window.
*
* The script is plain ASCII and is passed with `-EncodedCommand`, so no file is
* written and the machine's script execution policy is not involved.
*
* @param parentPid - the Desktop shell's process ID (the Host process's parent).
* @returns the full argument list, including the base64 command.
*/
function buildFocusArgs(parentPid) {
	if (!Number.isSafeInteger(parentPid) || parentPid <= 0) throw new RangeError("desktop focus: parent PID must be a positive integer");
	const script = `$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
using System.Text;

public static class ${C_SHARP_CLASS}
{
  private delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

  [DllImport("user32.dll")]
  private static extern bool EnumWindows(EnumWindowsProc callback, IntPtr lParam);
  [DllImport("user32.dll")]
  private static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);
  [DllImport("user32.dll")]
  private static extern uint GetWindowThreadProcessId(IntPtr hWnd, IntPtr processId);
  [DllImport("user32.dll")]
  private static extern IntPtr GetWindow(IntPtr hWnd, uint command);
  [DllImport("user32.dll")]
  private static extern bool IsWindowVisible(IntPtr hWnd);
  [DllImport("user32.dll")]
  private static extern bool IsIconic(IntPtr hWnd);
  [DllImport("user32.dll")]
  private static extern bool ShowWindow(IntPtr hWnd, int command);
  [DllImport("user32.dll")]
  private static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")]
  private static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")]
  private static extern bool BringWindowToTop(IntPtr hWnd);
  [DllImport("user32.dll")]
  private static extern bool AttachThreadInput(uint attach, uint attachTo, bool doAttach);
  [DllImport("kernel32.dll")]
  private static extern uint GetCurrentThreadId();
  [DllImport("user32.dll", CharSet = CharSet.Unicode)]
  private static extern int GetWindowTextLength(IntPtr hWnd);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)]
  private static extern int GetClassName(IntPtr hWnd, StringBuilder text, int max);
  [DllImport("user32.dll")]
  private static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);
  [DllImport("user32.dll")]
  private static extern void SwitchToThisWindow(IntPtr hWnd, bool altTab);

  [StructLayout(LayoutKind.Sequential)]
  private struct RECT
  {
    public int Left;
    public int Top;
    public int Right;
    public int Bottom;
  }

  // Prefer a titled Electron browser window; a stale hidden helper window (or
  // the tray icon's message window) must never win over the real one.
  public static IntPtr Find(int processId)
  {
    IntPtr best = IntPtr.Zero;
    int bestScore = -1;
    long bestArea = -1;
    EnumWindows(delegate(IntPtr hWnd, IntPtr lParam)
    {
      uint owner;
      GetWindowThreadProcessId(hWnd, out owner);
      if (owner != (uint)processId) return true;
      if (GetWindow(hWnd, 4) != IntPtr.Zero) return true;
      var className = new StringBuilder(64);
      GetClassName(hWnd, className, 64);
      int score = 0;
      if (className.ToString() == "Chrome_WidgetWin_1") score += 4;
      if (GetWindowTextLength(hWnd) > 0) score += 2;
      if (IsWindowVisible(hWnd)) score += 1;
      RECT rect;
      GetWindowRect(hWnd, out rect);
      long area = (long)(rect.Right - rect.Left) * (rect.Bottom - rect.Top);
      if (score > bestScore || (score == bestScore && area > bestArea))
      {
        best = hWnd;
        bestScore = score;
        bestArea = area;
      }
      return true;
    }, IntPtr.Zero);
    return best;
  }

  public static bool Raise(IntPtr hWnd)
  {
    if (hWnd == IntPtr.Zero) return false;
    if (IsIconic(hWnd)) ShowWindow(hWnd, 9);
    if (!IsWindowVisible(hWnd)) ShowWindow(hWnd, 5);
    uint foregroundThread = GetWindowThreadProcessId(GetForegroundWindow(), IntPtr.Zero);
    uint currentThread = GetCurrentThreadId();
    bool attached = foregroundThread != 0 && AttachThreadInput(currentThread, foregroundThread, true);
    BringWindowToTop(hWnd);
    bool raised = SetForegroundWindow(hWnd);
    if (attached) AttachThreadInput(currentThread, foregroundThread, false);
    if (!raised)
    {
      SwitchToThisWindow(hWnd, true);
      raised = GetForegroundWindow() == hWnd;
    }
    return raised;
  }
}
'@
$target = [${C_SHARP_CLASS}]::Find(${parentPid})
if ($target -ne [IntPtr]::Zero) { [void][${C_SHARP_CLASS}]::Raise($target) }
`;
	return [
		"-NoLogo",
		"-NoProfile",
		"-NonInteractive",
		"-EncodedCommand",
		Buffer.from(script, "utf16le").toString("base64")
	];
}
/**
* Create the per-activation focus action.
*
* @param options - platform, parent PID, spawner, clock, and limits.
* @returns an object whose `raise()` launches at most one helper per interval.
*/
function createDesktopFocus(options = {}) {
	const platform = options.platform ?? process.platform;
	const parentPid = options.parentPid ?? process.ppid;
	const spawnImpl = options.spawn ?? spawn;
	const now = options.now ?? Date.now;
	const minIntervalMs = options.minIntervalMs ?? DEFAULT_MIN_INTERVAL_MS;
	const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
	let lastLaunchedAt;
	return { raise() {
		if (platform !== "win32") return false;
		if (!Number.isSafeInteger(parentPid) || parentPid <= 0) return false;
		const at = now();
		if (lastLaunchedAt !== void 0 && at - lastLaunchedAt < minIntervalMs) return false;
		let args;
		try {
			args = buildFocusArgs(parentPid);
		} catch {
			return false;
		}
		lastLaunchedAt = at;
		try {
			const child = spawnImpl(POWERSHELL, args, {
				windowsHide: true,
				stdio: "ignore"
			});
			child.once?.("error", () => {});
			const timer = setTimeout(() => {
				try {
					child.kill?.();
				} catch {}
			}, timeoutMs);
			timer.unref?.();
			child.once?.("exit", () => clearTimeout(timer));
			child.unref?.();
			return true;
		} catch {
			return false;
		}
	} };
}
// src/shared/turn-attention.ts
/** Publish whether the latest turn stopped and still needs a human to resume it. */
const STATUS_BOARD_TURN_ATTENTION = "statusBoardTurnAttention";
const STATUS_BOARD_TURN_COMPLETION = "statusBoardTurnCompletion";
/** Keep the committed end sequence so consecutive successful turns are distinct. */
function foldTurnCompletion(state, event) {
	if (event.type === "session/end-seed" && event.data?.inherited === true) return null;
	if (event.type !== "turn/end") return state;
	return event.data?.reason?.kind === "completed" && typeof event.seq === "number" && Number.isSafeInteger(event.seq) && event.seq >= 0 ? event.seq : null;
}
function foldTurnAttention(state, event) {
	if (event.type === "turn/start") return false;
	if (event.type === "session/end-seed" && event.data?.inherited === true) return false;
	if (event.type !== "turn/end") return state;
	const reason = event.data?.reason;
	if (reason?.kind === "error" || reason?.kind === "interrupted") return true;
	return reason?.kind === "aborted" && reason.reason?.kind === "hook" && reason.reason.reason === "deepseek-account/signed-out";
}
// src/index.ts
/**
* The Host half of dsh-plugin-status-board.
*
* The board itself is rendered entirely by the Client half, because the
* Harness already streams the session list to the browser (see
* `references/practices.md`: "the framework drives; the plugin computes").
* The Host publishes the Loader row's validated `config` over a read-only
* route, and folds terminal turn failures into a Session list projection:
*
*   GET /status-board/config → { marker, config }
*
* `Config` is the schema the Loader validates `cordis.patch.yml` against, so an
* operator edits real, bounded values in the Plugins page instead of guessing.
* @module dsh-plugin-status-board
*/
/**
* Loader row schema.
*
* Every field is optional with a default: `cordis.patch.yml` ships the
* documented values, and a row that omits the whole `config` block must still
* activate. Bounds mirror `CONFIG_LIMITS`; `tests/config.test.ts` pins the
* resolver to the same ranges so the two cannot drift into disagreement.
*/
const Config = Schema.object({
	recentWindowHours: Schema.number().min(CONFIG_LIMITS.recentWindowHours.min).max(CONFIG_LIMITS.recentWindowHours.max).step(1).default(CONFIG_DEFAULTS.recentWindowHours).description("Width of the \"近期记录 / Recent records\" window, in hours."),
	maxRecent: Schema.number().min(CONFIG_LIMITS.maxRecent.min).max(CONFIG_LIMITS.maxRecent.max).step(1).default(CONFIG_DEFAULTS.maxRecent).description("Maximum rows shown in the \"近期记录 / Recent records\" board."),
	defaultCollapsed: Schema.union([
		Schema.const("decision"),
		Schema.const("executing"),
		Schema.const("recent"),
		Schema.const("none"),
		Schema.const("all")
	]).default(CONFIG_DEFAULTS.defaultCollapsed).description("Boards that start collapsed."),
	showEmptyBuckets: Schema.boolean().default(CONFIG_DEFAULTS.showEmptyBuckets).description("Whether an empty board still renders its header.")
});
const turnAttentionSchema = { parse(value) {
	if (typeof value !== "boolean") throw new TypeError("Expected a boolean turn-attention value");
	return value;
} };
const turnAttentionDefinition = {
	key: STATUS_BOARD_TURN_ATTENTION,
	stateVersion: 1,
	stateSchema: turnAttentionSchema,
	init: () => false,
	apply: foldTurnAttention,
	wire: {
		viewSchema: turnAttentionSchema,
		view: (state) => state
	}
};
const turnCompletionSchema = { parse(value) {
	if (value === null) return null;
	if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) throw new TypeError("Expected a successful turn end sequence or null");
	return value;
} };
const turnCompletionDefinition = {
	key: STATUS_BOARD_TURN_COMPLETION,
	stateVersion: 1,
	stateSchema: turnCompletionSchema,
	init: () => null,
	apply: foldTurnCompletion,
	wire: {
		viewSchema: turnCompletionSchema,
		view: (state) => state
	}
};
function registerTurnProjections(inner) {
	const projections = inner.get("sessionProjections");
	if (typeof projections?.register !== "function") return;
	inner.effect(async () => {
		await projections.register(turnAttentionDefinition);
	}, "status-board: turn attention projection");
	inner.effect(async () => {
		await projections.register(turnCompletionDefinition);
	}, "status-board: turn completion projection");
}
/**
* Write one JSON response.
*
* @param response - the route response.
* @param status - HTTP status code.
* @param body - value serialized with `JSON.stringify`; omitted for `HEAD`,
*   whose response must carry the headers but no body.
* @param extraHeaders - additional response headers (`Allow` on a 405).
*/
function writeJson(response, status, body, extraHeaders = {}, omitBody = false) {
	const payload = JSON.stringify(body);
	response.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		"content-length": String(Buffer.byteLength(payload)),
		"cache-control": "no-store",
		"x-content-type-options": "nosniff",
		...extraHeaders
	});
	response.end(omitBody ? "" : payload);
}
/** Methods this route answers. */
const ALLOWED_METHODS = "GET, HEAD";
/** Methods the focus route answers. */
const FOCUS_ALLOWED_METHODS = "POST";
/** Read one request header without assuming the server's casing. */
function headerValue(request, name) {
	const headers = request.headers;
	if (headers === void 0) return void 0;
	const wanted = name.toLowerCase();
	for (const [key, value] of Object.entries(headers)) {
		if (key.toLowerCase() !== wanted) continue;
		return typeof value === "string" ? value : value?.[0];
	}
}
/** Whether the request declares a JSON entity, which a form post cannot forge. */
function isJsonRequest(request) {
	const contentType = headerValue(request, "content-type");
	if (contentType === void 0) return false;
	return contentType.split(";", 1)[0]?.trim().toLowerCase() === "application/json";
}
/**
* Build the focus route handler.
*
* The Client half calls this only from a `dsh-app:` page after a notification
* click. It is deliberately not a control surface: the only effect is raising
* the Desktop window, so a repeated or unexpected call is harmless.
*
* `POST` without a JSON content type is refused: a cross-site form or
* `no-cors` post cannot use `application/json`, and a cross-origin JSON post
* would need a preflight this handler never approves.
*
* @param raise - launches the Windows helper; returns whether one started.
*/
function createFocusHandler(raise) {
	return (request, response) => {
		if ((request.method ?? "GET").toUpperCase() !== "POST") {
			writeJson(response, 405, {
				marker: STATUS_BOARD_FOCUS_MARKER,
				error: "method-not-allowed"
			}, { allow: FOCUS_ALLOWED_METHODS });
			return;
		}
		if (!isJsonRequest(request)) {
			writeJson(response, 415, {
				marker: STATUS_BOARD_FOCUS_MARKER,
				error: "unsupported-media-type"
			});
			return;
		}
		writeJson(response, 202, {
			marker: STATUS_BOARD_FOCUS_MARKER,
			raised: raise()
		});
	};
}
/**
* Build the config route handler.
*
* Only `GET` and `HEAD` are answered. Every other method gets `405` with the
* `Allow` header RFC 9110 §15.5.6 requires. The handler is pure and
* synchronous, so it cannot fail on I/O.
*
* @param config - the resolved configuration to publish.
*/
function createConfigHandler(config) {
	return (request, response) => {
		const method = (request.method ?? "GET").toUpperCase();
		if (method !== "GET" && method !== "HEAD") {
			writeJson(response, 405, {
				marker: STATUS_BOARD_CONFIG_MARKER,
				error: "method-not-allowed"
			}, { allow: ALLOWED_METHODS });
			return;
		}
		const payload = {
			marker: STATUS_BOARD_CONFIG_MARKER,
			config
		};
		if (method === "HEAD") {
			writeJson(response, 200, payload, {}, true);
			return;
		}
		writeJson(response, 200, payload);
	};
}
/**
* Activate the Host half.
*
* @param ctx - the Host context.
* @param rawConfig - the Loader row's `config` (validated by {@link Config}
*   before this runs, then re-clamped by the shared resolver).
* @param options - test seams; the Loader passes none.
*/
function apply(ctx, rawConfig, options = {}) {
	const config = resolveConfig(rawConfig);
	const focus = options.focus ?? createDesktopFocus();
	/** Register the read-only route on whatever web server is current. */
	const registerRoute = (inner) => {
		const webServer = inner.get("webServer");
		if (webServer === void 0 || typeof webServer.register !== "function") return;
		inner.effect(() => webServer.register({
			kind: "exact",
			path: STATUS_BOARD_CONFIG_PATH,
			handler: createConfigHandler(config)
		}), "status-board: config route");
		inner.effect(() => webServer.register({
			kind: "exact",
			path: STATUS_BOARD_FOCUS_PATH,
			handler: createFocusHandler(() => focus.raise())
		}), "status-board: window focus route");
	};
	if (typeof ctx.inject === "function") {
		ctx.inject(["webServer"], registerRoute);
		ctx.inject(["sessionProjections"], registerTurnProjections);
	} else {
		registerRoute(ctx);
		registerTurnProjections(ctx);
	}
	ctx.logger?.debug?.(`status-board: window=${config.recentWindowHours}h cap=${config.maxRecent} collapsed=${config.defaultCollapsed} empty=${String(config.showEmptyBuckets)}`);
}
export { Config, apply, createConfigHandler, createFocusHandler };
