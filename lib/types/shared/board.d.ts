/**
 * The board's pure core: classification, ordering, capping and collapse state.
 *
 * Every function here is deterministic and free of I/O so the delivery
 * contract (which board a Session lands in, in what order, and how many rows
 * survive the cap) is covered by ordinary unit tests instead of a live Harness.
 * @module dsh-plugin-status-board/shared/board
 */
import { type BoardSnapshot, type BucketId, type CollapseMode, type CollapseState, type ResolvedStatusBoardConfig, type SessionSignal } from './types.ts';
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
export declare function classifySession(signal: SessionSignal): BucketId;
/**
 * Newest first, ties broken by id so the order is stable across snapshots
 * (two Sessions touched in the same millisecond must not swap places on every
 * render).
 */
export declare function compareByRecency(left: SessionSignal, right: SessionSignal): number;
/**
 * Whether a Session falls inside the "recent records" window.
 *
 * An unknown timestamp (`0`, or any non-finite value) is treated as recent:
 * hiding a Session because its timestamp is missing would be a silent data
 * loss for the user.
 */
export declare function isWithinWindow(signal: SessionSignal, now: number, windowHours: number): boolean;
/**
 * Turn Session signals into the three boards.
 *
 * @param signals - every Session the caller can see.
 * @param config - resolved plugin configuration.
 * @param now - clock injection point (epoch ms); defaults to `Date.now()`.
 * @returns a snapshot whose three boards are always present.
 */
export declare function buildBoard(signals: readonly SessionSignal[], config: Pick<ResolvedStatusBoardConfig, 'recentWindowHours' | 'maxRecent'>, now?: number): BoardSnapshot;
/** Total number of rows currently visible across every board. */
export declare function totalRows(snapshot: BoardSnapshot): number;
/** Resolve the configured initial collapse mode into a concrete state. */
export declare function resolveCollapse(mode: CollapseMode): CollapseState;
/** Flip one board's collapse state, returning a new immutable state. */
export declare function toggleCollapse(state: CollapseState, id: BucketId): CollapseState;
/** Whether `id` is collapsed in `state`. */
export declare function isCollapsed(state: CollapseState, id: BucketId): boolean;
/**
 * The accessible label the toggle button announces: it names the board, the
 * resulting action, and the row count, so a screen-reader user does not need
 * the visual badge.
 */
export declare function bucketToggleLabel(translate: (key: 'bucket.expand' | 'bucket.collapse', params: Record<string, string | number>) => string, name: string, collapsed: boolean, count: number): string;
