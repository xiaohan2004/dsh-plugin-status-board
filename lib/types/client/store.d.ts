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
import { type LocaleId } from '../shared/i18n.ts';
import { type BoardSnapshot, type BucketId, type CollapseState, type ResolvedStatusBoardConfig, type SessionSignal, type StatusBoardConfig } from '../shared/types.ts';
import { type SessionsFace } from './session-source.ts';
import type { PendingInteractionsFace } from './pending-interactions.ts';
/**
 * The minimal storage face the store needs (browser `localStorage` subset).
 *
 * `removeItem` is part of it because forgetting a preference means deleting its
 * key, not writing back a default: a stored default is indistinguishable from a
 * choice the user made, so the control that offers the reset could never disable
 * itself again.
 */
export interface CollapseStorage {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
}
/** Locale service face (mirrored structurally). */
export interface LocaleFace {
    getSnapshot(): {
        active: string;
    };
    subscribe(listener: () => void): () => void;
}
/** Loading state of the board's data. */
export type BoardStatus = 'loading' | 'ready' | 'error';
/** One immutable view state. */
export interface BoardState {
    /** The three boards. */
    readonly board: BoardSnapshot;
    /** Session signals before any filtering or truncation of the rendered boards. */
    readonly sessions: readonly SessionSignal[];
    /** Which boards are collapsed right now. */
    readonly collapse: CollapseState;
    /** Configuration in force (Host-published, or defaults). */
    readonly config: ResolvedStatusBoardConfig;
    /**
     * `'loading'` while the Harness is still enumerating sessions, `'error'` when
     * the profile exposes no session list at all, otherwise `'ready'`.
     */
    readonly status: BoardStatus;
    /** Active locale id, resolved from the Harness locale service. */
    readonly locale: LocaleId;
}
/** The store's public surface. */
export interface BoardStore {
    getSnapshot(): BoardState;
    subscribe(listener: () => void): () => void;
    /** Flip one board, persisting the choice. */
    toggle(id: BucketId): void;
    /** Stop every subscription (plugin unload / HMR). */
    dispose(): void;
}
/** Persistence key; versioned so a future shape change can ignore old data. */
export declare const COLLAPSE_STORAGE_KEY = "dsh-plugin-status-board.collapse.v1";
/** Inputs the Client half hands the store. */
export interface BoardStoreOptions {
    /** The Harness `sessions` service, when the profile provides one. */
    readonly sessions?: SessionsFace | undefined;
    /** The Harness locale service, when the profile provides one. */
    readonly locale?: LocaleFace | undefined;
    /**
     * Published human interactions, when the composition exposes the Session UI.
     */
    readonly pendingInteractions?: PendingInteractionsFace | undefined;
    /** Browser storage; `undefined` disables persistence. */
    readonly storage?: CollapseStorage | undefined;
    /** Clock injection point (tests). */
    readonly now?: (() => number) | undefined;
    /**
     * Configuration source. Defaults to fetching {@link STATUS_BOARD_CONFIG_PATH};
     * tests replace it with a synchronous value.
     */
    readonly loadConfig?: (() => Promise<ResolvedStatusBoardConfig | undefined>) | undefined;
}
/**
 * Read a persisted collapse state.
 *
 * Only a complete, well-typed record is accepted; anything else (older shape,
 * corrupted JSON, a board added later) falls back to `undefined` so the
 * configured default applies instead of an arbitrary partial state.
 */
export declare function parseCollapse(raw: string | null): CollapseState | undefined;
/** Serialize a collapse state for persistence. */
export declare function serializeCollapse(state: CollapseState): string;
/**
 * Narrow an untrusted JSON value into a `StatusBoardConfig`.
 *
 * The Host is not an adversarial party, but it can be an *older or newer*
 * build, and a proxy can answer in its place. Unknown keys are dropped and
 * wrong-typed values are omitted, so `resolveConfig` then applies its own
 * defaults and bounds instead of receiving `as never` nonsense.
 */
export declare function toStatusBoardConfig(value: unknown): StatusBoardConfig | undefined;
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
export declare function loadPublishedConfig(fetchImpl: typeof fetch | undefined, timeoutMs?: number): Promise<ResolvedStatusBoardConfig | undefined>;
/**
 * Create the store.
 *
 * @param options - the services and seams the store may use.
 * @returns a store the view can subscribe to.
 */
export declare function createBoardStore(options: BoardStoreOptions): BoardStore;
