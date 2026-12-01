import Schema from "@deepseek-ai/schemastery";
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
*/
function apply(ctx, rawConfig) {
	const config = resolveConfig(rawConfig);
	/** Register the read-only route on whatever web server is current. */
	const registerRoute = (inner) => {
		const webServer = inner.get("webServer");
		if (webServer === void 0 || typeof webServer.register !== "function") return;
		inner.effect(() => webServer.register({
			kind: "exact",
			path: STATUS_BOARD_CONFIG_PATH,
			handler: createConfigHandler(config)
		}), "status-board: config route");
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
export { Config, apply, createConfigHandler };
