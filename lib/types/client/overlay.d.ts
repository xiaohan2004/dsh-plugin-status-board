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
import { type ReactElement } from 'react';
import { createTranslate } from '../shared/i18n.ts';
import type { BoardStore } from './store.ts';
import type { AnswerQuestion } from './QuestionCard.tsx';
import { type FabPositionStorage } from './fab-geometry.ts';
import { type HiddenCompletionSource, type UseSessionStatus } from './completion-unread.ts';
/**
 * Open/closed state for one disclosure surface.
 *
 * A tiny observable rather than React state because the trigger and the panel
 * are separate slot registrations (or, for the tree, a portal target outside
 * React's managed children). `getSnapshot` returns a primitive, which keeps
 * `useSyncExternalStore` from re-rendering on every read.
 */
export interface OverlayController {
    subscribe(listener: () => void): () => void;
    getSnapshot(): boolean;
    toggle(): void;
    close(): void;
}
/** Create one controller; `apply` owns one per surface for the module lifetime. */
export declare function createOverlayController(initial?: boolean): OverlayController;
/** Accessible name that states every count, since the trigger is icon+text only. */
export declare function describeCounts(translate: ReturnType<typeof createTranslate>, counts: {
    readonly decision: number;
    readonly executing: number;
    readonly recent: number;
    readonly unread?: number | undefined;
}): string;
/** Circumference of the 44px SVG ring (r = 17). */
export declare const DONUT_CIRCUMFERENCE = 106.814;
export interface DonutSegmentArc {
    readonly strokeDasharray: string;
    readonly strokeDashoffset: number;
    readonly opacity: number;
}
/** Compute stroke dasharray and offset for each of the 4 donut arcs (clockwise: decision -> executing -> unread -> recent). */
export declare function computeDonutArcs(counts: {
    readonly decision: number;
    readonly executing: number;
    readonly unread: number;
    readonly recent: number;
}): Record<'decision' | 'executing' | 'unread' | 'recent', DonutSegmentArc>;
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
export declare function BoardNavEntry({ tree, store, size, resolveNavigation, useSessionStatus, hiddenCompletion, }: {
    readonly tree: OverlayController;
    readonly store: BoardStore;
    readonly size: number;
    readonly resolveNavigation: () => ((sessionId: string) => void) | undefined;
    /**
     * The platform's `useSessionStatus` slot hook, when this shell provides it.
     *
     * It arrives as a slot prop rather than a service, so it is threaded in from the
     * registration rather than obtained from `ctx`. Optional: an older shell or a test
     * renderer simply has no completion reminders.
     */
    readonly useSessionStatus?: UseSessionStatus | undefined;
    readonly hiddenCompletion?: HiddenCompletionSource | undefined;
}): ReactElement;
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
export declare function BoardOverlay({ controller, store, resolveNavigation, answerQuestion, positionStorage, useSessionStatus, hiddenCompletion, }: {
    readonly controller: OverlayController;
    readonly store: BoardStore;
    readonly resolveNavigation: () => ((sessionId: string) => void) | undefined;
    readonly answerQuestion?: AnswerQuestion | undefined;
    /** Where the remembered position lives; `undefined` keeps it in memory only. */
    readonly positionStorage?: FabPositionStorage | undefined;
    /** The platform's `useSessionStatus` slot hook, when the shell provides it. */
    readonly useSessionStatus?: UseSessionStatus | undefined;
    readonly hiddenCompletion?: HiddenCompletionSource | undefined;
}): ReactElement | null;
