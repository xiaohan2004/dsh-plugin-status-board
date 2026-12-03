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
import Schema from '@deepseek-ai/schemastery';
import { type DesktopFocus } from './window-focus.ts';
import type { ResolvedStatusBoardConfig, StatusBoardConfig } from './shared/types.ts';
/**
 * Loader row schema.
 *
 * Every field is optional with a default: `cordis.patch.yml` ships the
 * documented values, and a row that omits the whole `config` block must still
 * activate. Bounds mirror `CONFIG_LIMITS`; `tests/config.test.ts` pins the
 * resolver to the same ranges so the two cannot drift into disagreement.
 */
export declare const Config: Schema<Schemastery.ObjectS<NoInfer<{
    recentWindowHours: Schema<number, number, "defined">;
    maxRecent: Schema<number, number, "defined">;
    defaultCollapsed: Schema<"decision" | "executing" | "recent" | "none" | "all", "decision" | "executing" | "recent" | "none" | "all", "defined">;
    showEmptyBuckets: Schema<boolean, boolean, "defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    recentWindowHours: Schema<number, number, "defined">;
    maxRecent: Schema<number, number, "defined">;
    defaultCollapsed: Schema<"decision" | "executing" | "recent" | "none" | "all", "decision" | "executing" | "recent" | "none" | "all", "defined">;
    showEmptyBuckets: Schema<boolean, boolean, "defined">;
}>>, "plain">;
/** Request face a route handler receives (the slice this plugin reads). */
export interface RouteRequest {
    readonly url?: string | undefined;
    readonly method?: string | undefined;
    readonly headers?: Record<string, string | readonly string[] | undefined> | undefined;
}
/** Response face a route handler writes (the slice this plugin uses). */
export interface RouteResponse {
    statusCode: number;
    writeHead(status: number, headers?: Record<string, string>): void;
    end(body?: string): void;
}
/** One exact-path route registration. */
export interface WebRoute {
    readonly kind: 'exact' | 'prefix';
    readonly path: string;
    readonly handler: (request: RouteRequest, response: RouteResponse) => void | Promise<void>;
}
/** The web-server service face (`ctx.webServer`). */
export interface WebServerFace {
    register(route: WebRoute): () => void;
}
/** The Cordis context slices this plugin consumes. */
export interface StatusBoardHostContext {
    get(name: string): unknown;
    effect(callback: () => unknown, label?: string): unknown;
    /**
     * Run `callback` once the named service is available, and again for each new
     * generation of it. Optional: a composition without it registers eagerly.
     */
    inject?: ((deps: readonly string[], callback: (ctx: StatusBoardHostContext) => unknown) => unknown) | undefined;
    logger?: {
        debug?(message: string): void;
    } | undefined;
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
export declare function createFocusHandler(raise: () => boolean): (request: RouteRequest, response: RouteResponse) => void;
/**
 * Build the config route handler.
 *
 * Only `GET` and `HEAD` are answered. Every other method gets `405` with the
 * `Allow` header RFC 9110 §15.5.6 requires. The handler is pure and
 * synchronous, so it cannot fail on I/O.
 *
 * @param config - the resolved configuration to publish.
 */
export declare function createConfigHandler(config: ResolvedStatusBoardConfig): (request: RouteRequest, response: RouteResponse) => void;
/** Optional collaborators, so a test can observe the focus route without a process. */
export interface StatusBoardHostOptions {
    /** Desktop-window raiser; defaults to the Windows helper. */
    readonly focus?: DesktopFocus;
}
/**
 * Activate the Host half.
 *
 * @param ctx - the Host context.
 * @param rawConfig - the Loader row's `config` (validated by {@link Config}
 *   before this runs, then re-clamped by the shared resolver).
 * @param options - test seams; the Loader passes none.
 */
export declare function apply(ctx: StatusBoardHostContext, rawConfig?: StatusBoardConfig, options?: StatusBoardHostOptions): void;
export type { ResolvedStatusBoardConfig, StatusBoardConfig } from './shared/types.ts';
