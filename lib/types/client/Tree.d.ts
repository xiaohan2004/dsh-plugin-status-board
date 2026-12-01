/**
 * The sidebar's inline status tree.
 *
 * This surface is deliberately a *navigation* tree, not a board: it mirrors the
 * Workspace browser's click contract (click a session row → open that session)
 * and renders no approval or answer controls. Question cards live in the
 * floating board (entry ②), where there is room for them.
 *
 * Shape: one disclosure per board, each containing the sessions classified into
 * that board. The three boards double as the three "project" folders the user
 * asked for, so the tree needs no separate grouping layer.
 *
 * The component is rendered through a portal into the sidebar's `nav` (see
 * `overlay.tsx`); it therefore inherits the sidebar's width and theme instead of
 * being a floating surface.
 * @module dsh-plugin-status-board/client/Tree
 */
import { type ReactElement } from 'react';
import type { BoardStore } from './store.ts';
/** The tree's props: the store it renders and the navigation seam. */
export interface TreeProps {
    readonly store: BoardStore;
    /**
     * Resolve the navigation seam at render time, so a late `uiWorkspace` still
     * turns rows into links. Without it rows are static text, never fake buttons.
     */
    readonly onOpenSession: ((sessionId: string) => void) | undefined;
}
/**
 * The inline tree.
 *
 * @param props - the store plus the navigation seam.
 */
export declare function StatusTree({ store, onOpenSession }: TreeProps): ReactElement;
