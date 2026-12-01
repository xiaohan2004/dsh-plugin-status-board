/**
 * Pointer state machine for the floating entry.
 *
 * Kept apart from the component because the rules here are the ones that are hard
 * to see in a browser and easy to break by editing JSX:
 *
 * - a gesture is a click until it travels past {@link DRAG_THRESHOLD}, so a shaky
 *   hand does not turn every press into a move;
 * - a gesture that *did* become a drag must not also fire the click that the
 *   browser emits on release, or moving the entry would toggle the panel;
 * - the panel is put away when the gesture becomes a drag, not when it starts.
 *   Closing on press would make the entry impossible to use as a dismiss control:
 *   click-while-open would close and immediately reopen.
 *
 * Pointer capture is requested so the gesture survives the pointer leaving the
 * button, which happens as soon as the user drags faster than the cursor follows.
 *
 * @module dsh-plugin-status-board/client/fab-drag
 */
import type { FabPosition } from './fab-geometry.ts';
/**
 * Travel, in CSS pixels, before a press counts as a drag instead of a click.
 *
 * 4px is the usual slop allowance for a deliberate click: below it a hand cannot
 * produce a meaningful displacement, above it the user clearly means to move.
 */
export declare const DRAG_THRESHOLD = 4;
/** Step applied by one arrow-key press; Shift doubles it via the caller. */
export declare const KEYBOARD_STEP = 8;
/** What a finished gesture turned out to be. */
export type GestureOutcome = 'click' | 'drag';
/** Callbacks the owner supplies; none of them may be a no-op by accident. */
export interface FabDragHandlers {
    /** The gesture is now a drag: the owner should put the panel away. */
    onDragStart(): void;
    /**
     * The pointer moved while dragging. Receives the *unclamped* position so the
     * owner can keep the raw intent and clamp only when rendering.
     */
    onDragMove(position: FabPosition): void;
    /** The gesture ended; `moved` distinguishes a drag from a click. */
    onDragEnd(position: FabPosition, moved: number): void;
}
/** What {@link useFabDrag} returns: wire these onto the button. */
export interface FabDragBinding {
    readonly dragging: boolean;
    /**
     * True when the click that just fired is the tail of a drag and must be ignored.
     * The handler clears it, so it applies to exactly one click.
     */
    shouldIgnoreClick(): boolean;
    onPointerDown(event: React.PointerEvent<HTMLElement>): void;
    onPointerMove(event: React.PointerEvent<HTMLElement>): void;
    onPointerUp(event: React.PointerEvent<HTMLElement>): void;
    onPointerCancel(event: React.PointerEvent<HTMLElement>): void;
}
/**
 * Track one drag gesture on the entry.
 *
 * @param readPosition - current on-screen position, read at press time so the drag
 *   starts from wherever the entry actually is (including after a clamp).
 * @param handlers - callbacks fired as the gesture progresses.
 */
export declare function useFabDrag(readPosition: () => FabPosition, handlers: FabDragHandlers): FabDragBinding;
