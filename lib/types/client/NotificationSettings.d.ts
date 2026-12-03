import { type ComponentType, type ReactNode } from 'react';
import { type HiddenCompletionSource, type UseSessionStatus } from './completion-unread.ts';
import { type NotificationPreferences } from './notifications.ts';
import type { BoardStore } from './store.ts';
interface Props {
    readonly preferences: NotificationPreferences;
    readonly store: BoardStore;
}
interface SwitchProps {
    readonly label: string;
    readonly checked: boolean;
    readonly disabled?: boolean;
    readonly onChange: (checked: boolean) => void;
}
interface ButtonProps {
    readonly children: ReactNode;
    readonly 'aria-label': string;
    readonly size: 'sm';
    readonly variant: 'ghost';
    readonly disabled?: boolean;
    readonly onClick: () => void;
}
/** The two controls supplied by DSH's browser module loader. */
export interface NotificationControls {
    readonly Switch?: ComponentType<SwitchProps>;
    readonly Button?: ComponentType<ButtonProps>;
}
/** Share the view between the bundle pane and the dedicated settings section. */
export declare function NotificationSettings({ preferences, store, controls, standalone }: Props & {
    readonly controls?: NotificationControls | undefined;
    readonly standalone?: boolean;
}): import("react").JSX.Element;
/** Keep the installed web app icon in sync on platforms with an app badge API. */
export declare function NotificationBadge({ preferences, store, useSessionStatus, hiddenCompletion }: Props & {
    readonly useSessionStatus?: UseSessionStatus | undefined;
    readonly hiddenCompletion?: HiddenCompletionSource | undefined;
}): null;
export {};
