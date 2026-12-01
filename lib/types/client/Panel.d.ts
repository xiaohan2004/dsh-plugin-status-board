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
import { type ReactElement } from 'react';
import { type BucketId, type BoardEntry } from '../shared/types.ts';
import { type Translate } from '../shared/i18n.ts';
import type { BoardStore } from './store.ts';
import { type AnswerQuestion } from './QuestionCard.tsx';
/** The panel's props: the store it renders plus the navigation seam. */
export interface PanelProps {
    /** The store this panel renders; created by the Client half's `apply`. */
    readonly store: BoardStore;
    /**
     * Resolve the navigation seam, or `undefined` when this composition has none.
     *
     * A function rather than a captured handler: `uiWorkspace` may mount after
     * this plugin, so the render (not `apply`) has to be the moment the
     * affordance is decided.
     */
    readonly resolveNavigation?: (() => ((sessionId: string) => void) | undefined) | undefined;
    /**
     * Submit one continued question batch. `undefined` keeps the card read-only
     * and directs the user to the session, which is the correct fallback when the
     * composition does not expose the user-questions Remote namespace.
     */
    readonly answerQuestion?: AnswerQuestion | undefined;
}
/**
 * A coarse clock for relative timestamps.
 *
 * The store only republishes when session data changes, so a sidebar left open
 * on an idle page would otherwise keep saying "just now" for an hour.
 */
export declare function useRelativeClock(): number;
/** The chevron drawn by the toggle; pure markup, no icon dependency. */
export declare function Chevron({ collapsed }: {
    readonly collapsed: boolean;
}): ReactElement;
/** The board's own glyph, reused by any icon surface. */
export declare function BoardGlyph({ size }: {
    readonly size?: number;
}): ReactElement;
/** One row. Exported for the view tests, which exercise the real click path. */
export declare function Row({ entry, bucket, translate, now, onOpen, answerQuestion, }: {
    readonly entry: BoardEntry;
    readonly bucket: BucketId | 'unread';
    readonly translate: Translate;
    readonly now: number;
    readonly onOpen: ((sessionId: string) => void) | undefined;
    readonly answerQuestion?: AnswerQuestion | undefined;
}): ReactElement;
/**
 * The board module.
 *
 * @param props - the store plus the navigation seam.
 */
export declare function BoardPanel({ store, resolveNavigation, answerQuestion }: PanelProps): ReactElement;
