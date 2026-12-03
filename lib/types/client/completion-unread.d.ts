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
import type { BoardStore } from './store.ts';
/** One session's status as the platform publishes it (only the field we read). */
export interface SessionStatusLike {
    readonly completionUnread?: boolean | undefined;
}
/** The whole status map: session id → status. */
export type SessionStatusMap = ReadonlyMap<string, SessionStatusLike>;
/**
 * The `useSessionStatus` slot hook, mirrored structurally.
 *
 * A selector hook over the status map. Mirrored rather than imported because the
 * Harness ships as a running application, not as a package this plugin can depend
 * on; a structural mirror keeps the plugin buildable on its own.
 */
export type UseSessionStatus = (selector: (map: SessionStatusMap) => SessionStatusMap) => SessionStatusMap;
export interface VisiblePanelSource {
    getSnapshot(): {
        readonly activePanelId: string | null;
    };
    subscribe(listener: () => void): () => void;
}
export interface HiddenCompletionSource {
    getSnapshot(): ReadonlySet<string>;
    subscribe(listener: () => void): () => void;
}
/** Track successful completions in the retained conversation while its reply view is hidden. */
export declare function createHiddenCompletionSource(store: BoardStore): {
    source: HiddenCompletionSource;
    isReplyViewHidden: () => boolean;
    start(): () => void;
    connectPanel(current: VisiblePanelSource): () => void;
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
export declare function useSessionStatusMap(useSessionStatus?: UseSessionStatus | undefined, hiddenCompletion?: HiddenCompletionSource): SessionStatusMap;
/**
 * The map, made available to rows without threading a prop through every layer.
 *
 * The tree and the panel are separate React roots, so each provides its own
 * value; rows read it here rather than taking another parameter.
 */
export declare const UnreadStatusContext: import("react").Context<SessionStatusMap>;
/** Read the status map published by the nearest provider. */
export declare function useUnreadStatuses(): SessionStatusMap;
/** Whether one session is finished-but-unopened. */
export declare function isCompletionUnread(statuses: SessionStatusMap, sessionId: string): boolean;
/**
 * How many of `entries` are finished-but-unopened.
 *
 * Counted from the rows actually on screen rather than from the map: the map also
 * contains sessions this board does not show (filtered out, collapsed away, or
 * belonging to another workspace), and a header that counts rows it does not list
 * is a small lie that users notice.
 */
export declare function countCompletionUnread(statuses: SessionStatusMap, entries: readonly {
    readonly id: string;
}[]): number;
