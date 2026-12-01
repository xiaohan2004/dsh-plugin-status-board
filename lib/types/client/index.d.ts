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
import { type CollapseStorage } from './store.ts';
import type { SessionListLike } from './session-source.ts';
import { type NotificationControls } from './NotificationSettings.tsx';
/**
 * Services the Client half requires; Cordis waits for all of them.
 *
 * `uiWorkspace` is deliberately NOT here: it is optional, and its absence only
 * removes the rows' "open" affordance (see `resolveNavigation`).
 */
export declare const inject: string[];
/** The Harness locale service face, mirrored structurally. */
export interface LocaleService {
    getSnapshot(): {
        active: string;
    };
    subscribe(listener: () => void): () => void;
    register(ns: string, locale: string, dict: Record<string, string>): () => void;
}
/** The Harness `sessions` service face, mirrored structurally. */
export interface SessionsService {
    readonly list: {
        getSnapshot(): SessionListLike;
        subscribe(listener: () => void): () => void;
    };
}
/**
 * The Client navigation service that actually opens a Session.
 *
 * `sessions` has no `open` method — the shipped navigation lives on
 * `uiWorkspace.openSession`, which selects the Session and shows its
 * Conversation as one action. Optional: without it, rows stay static.
 */
export interface WorkspaceNavigationService {
    openSession(sessionId: string): void;
}
/** The Cordis client context slice this module uses. */
export interface ClientContext {
    readonly slots: {
        register(options: Record<string, unknown>, component: unknown): () => void;
        inject(key: string, callback: () => () => void): () => void;
    };
    readonly sessions: SessionsService;
    readonly locale: LocaleService;
    get(name: string): unknown;
    effect(callback: () => unknown, label?: string): unknown;
    /**
     * Wait for optional services on a child context. Used for the answer Remote:
     * the board must keep working when a composition disables user-questions.
     */
    inject(keys: readonly string[], callback: (ctx: Pick<ClientContext, 'get' | 'effect'>) => void, label?: string): unknown;
}
/**
 * Read the browser's `localStorage` without assuming it is available.
 *
 * A probe write decides availability: some embeddings expose the object but
 * throw on `setItem` (private mode, blocked third-party storage), and a failure
 * at first toggle would otherwise lose the click.
 */
export declare function browserStorage(): CollapseStorage | undefined;
/**
 * Flatten a nested locale file into the flat dictionary the Harness locale
 * service stores (its `register(ns, locale, dict)` takes `Record<string, string>`;
 * the JSON resources stay nested for readability and for the Plugin Manager's
 * `meta.*` lookup).
 */
export declare function flattenDictionary(value: unknown, prefix?: string): Record<string, string>;
/**
 * Activate the Client half.
 *
 * @param ctx - the Cordis client context.
 */
export declare function apply(ctx: ClientContext, getNotificationControls?: () => NotificationControls | undefined): void;
