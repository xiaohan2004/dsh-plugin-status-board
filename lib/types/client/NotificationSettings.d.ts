import { type UseSessionStatus } from './completion-unread.ts';
import { type NotificationPreferences } from './notifications.ts';
import type { BoardStore } from './store.ts';
interface Props {
    readonly preferences: NotificationPreferences;
    readonly store: BoardStore;
}
/** Device-local settings, shown in the bundle's settings page. */
export declare function NotificationSettings({ preferences, store }: Props): import("react").JSX.Element;
/** Keep the installed web app icon in sync on platforms with an app badge API. */
export declare function NotificationBadge({ preferences, store, useSessionStatus }: Props & {
    readonly useSessionStatus?: UseSessionStatus | undefined;
}): null;
export {};
