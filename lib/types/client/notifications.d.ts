import type { SessionSignal } from '../shared/types.ts';
import type { BoardStore, CollapseStorage } from './store.ts';
export type NoticeKind = 'decision' | 'completed';
type NoticePreferences = Readonly<{
    decision: boolean;
    completed: boolean;
    decisionSound: boolean;
    completedSound: boolean;
    badge: boolean;
}>;
export declare function createNotificationPreferences(storage?: CollapseStorage): {
    getSnapshot: () => Readonly<{
        decision: boolean;
        completed: boolean;
        decisionSound: boolean;
        completedSound: boolean;
        badge: boolean;
    }>;
    subscribe(listener: () => void): () => void;
    set(key: keyof NoticePreferences, enabled: boolean): void;
};
export type NotificationPreferences = ReturnType<typeof createNotificationPreferences>;
interface Notice {
    readonly kind: NoticeKind;
    readonly session: SessionSignal;
}
/** One notice per new decision episode or committed successful turn. */
export declare function createNoticeTracker(now?: () => number): (sessions: readonly SessionSignal[] | undefined) => readonly Notice[];
export declare function isDshInBackground(): boolean;
export declare function getNotificationPermission(): NotificationPermission | 'unavailable';
export declare function canShowNotification(): boolean;
export declare function showNotification(title: string, options: NotificationOptions, open?: () => void): boolean;
export declare function watchSessionNotifications(store: BoardStore, preferences: NotificationPreferences, openSession: (id: string) => void, isReplyViewHidden?: typeof isDshInBackground): () => void;
export declare function supportsAppBadge(): boolean;
/** A web app badge is only available on supported, installed app surfaces. */
export declare function writeAppBadge(count: number): void;
export {};
