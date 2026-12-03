/**
 * Reduce the Harness Client's session-list snapshot into {@link SessionSignal}s.
 *
 * This is the ONLY file that knows the shape of the runtime's session list. A
 * Harness release that renames a field changes this adapter and nothing else;
 * the classifier, the view and every test keep working against the reduced
 * shape.
 *
 * ## What this adapter learned from real data
 *
 * Every field read here was checked against the installed Harness AND against
 * 188 real session logs on disk (`SessionListState` publishes
 * `{ ids, byId, phase, projectionsBySession }`; a summary carries
 * `id / displayTitle / title? / cwd? / parentId? / origin? / running / blank /
 * updatedAt`).
 *
 * Two traps were found by auditing those logs rather than by reading types:
 *
 * 1. **`team/task.ready` does not exist.** A team board records
 *    `{ id, revision, subject, description, status, ... }`; there is no `ready`
 *    field on the wire, so a rule keyed on it is dead code. Worse, the tasks a
 *    board carries are the team's *historical* work items: a finished ticket
 *    keeps listing its `pending` tasks forever, so treating them as "needs a
 *    decision" pins a completed session to the decision board indefinitely.
 * 2. **A parked question is an `ask_user_question` call without its result.**
 *    That is what the logs show for a timed question waiting for an answer.
 *
 * ## Human actions surfaced by the runtime
 *
 * The projection's fold only tracks `ask_user_question` calls made under the
 * timed tool schema; calls made under the blocking schema (the shipped
 * presets), direct plan reviews, and approvals surface in the Session UI.
 * Terminal errors and abnormal interruptions come from the Host turn-attention
 * projection. DSH's manual-continuation signal is available in older profiles.
 * @module dsh-plugin-status-board/client/session-source
 */
import type { ActiveQuestion, SessionSignal } from '../shared/types.ts';
import { STATUS_BOARD_TURN_ATTENTION, STATUS_BOARD_TURN_COMPLETION } from '../shared/turn-attention.ts';
/**
 * The `userQuestions` projection face.
 *
 * `active` holds the questions currently waiting for a human answer. When the
 * deployment publishes this projection it is the cheapest correct signal; an
 * absent projection simply means "nothing is parked on this session".
 */
export interface UserQuestionsProjectionLike {
    readonly active?: readonly unknown[] | undefined;
}
/** One session's projection values (only the slices this plugin reads). */
export interface ProjectionLike {
    readonly values?: ProjectionValuesLike | undefined;
}
/** One session summary as the Client snapshot publishes it. */
export interface SessionSummaryLike {
    readonly id?: string | undefined;
    /** Title the browser renders in the sidebar. */
    readonly displayTitle?: string | undefined;
    /** Alternate title field some releases carry. */
    readonly title?: string | undefined;
    /** Working directory of the session, when known. */
    readonly cwd?: string | undefined;
    /** `'subagent'` for child sessions spawned by a delegation. */
    readonly origin?: string | undefined;
    /** Durable direct parent id, present on child sessions. */
    readonly parentId?: string | undefined;
    /** Whether the session's agent is currently working. */
    readonly running?: boolean | undefined;
    /** The Shell can retain a session while showing a separate main panel. */
    readonly retainedBy?: {
        readonly mainView?: number | undefined;
    } | undefined;
    /** A session that has never exchanged a message. */
    readonly blank?: boolean | undefined;
    /** Newest activity timestamp, when the snapshot carries one. */
    readonly lastActivityAt?: number | undefined;
    /** Creation/update timestamp used when `lastActivityAt` is absent. */
    readonly updatedAt?: number | undefined;
    /**
     * Projection values carried by the list row itself (the Host's list
     * projection column). The resident `projectionsBySession` map is the
     * fallback for compositions that only publish it there.
     */
    readonly projectionValues?: ProjectionValuesLike | undefined;
}
/** The values slice of a session projection snapshot. */
export interface ProjectionValuesLike {
    readonly userQuestions?: UserQuestionsProjectionLike | undefined;
    readonly [STATUS_BOARD_TURN_ATTENTION]?: boolean | undefined;
    readonly [STATUS_BOARD_TURN_COMPLETION]?: number | null | undefined;
    /** Sequence number of a failed turn eligible for manual continuation, or null. */
    readonly conversationContinuation?: unknown;
    readonly inbox?: unknown;
}
/** The session-list snapshot the Client publishes (`SessionListState`). */
export interface SessionListLike {
    readonly byId?: Readonly<Record<string, SessionSummaryLike>> | undefined;
    /** `'pending'` until the first enumeration settles. */
    readonly phase?: 'pending' | 'ready' | undefined;
    readonly projectionsBySession?: Readonly<Record<string, ProjectionLike>> | undefined;
}
/** The `sessions` service face this plugin consumes. */
export interface SessionsFace {
    readonly list?: {
        getSnapshot(): SessionListLike;
        subscribe(listener: () => void): () => void;
    } | undefined;
}
/**
 * Whether the timed-question projection has a pending human answer.
 *
 * Only `userQuestions.active` counts. A team board's `pending` task must not:
 * those rows are the team's work items, they stay `pending` in the log of a
 * finished session forever, and no field marks one as waiting for the user.
 * Treating them as decisions was the defect that pinned a six-day-old completed
 * session to the decision board.
 */
export declare function isAwaitingDecision(projection: ProjectionLike | undefined): boolean;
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
export declare function questionsOf(projection: ProjectionLike | undefined): readonly ActiveQuestion[];
/** Whether a summary describes a subagent child rather than a top-level session. */
export declare function isSubagentChild(summary: SessionSummaryLike): boolean;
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
export declare function collectSessionSignals(list: SessionListLike | undefined, pendingInteractions?: ReadonlySet<string> | undefined, pendingKey?: ((sessionId: string) => string | undefined) | undefined): SessionSignal[];
