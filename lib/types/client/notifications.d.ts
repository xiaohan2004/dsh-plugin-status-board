import type { SessionSignal } from '../shared/types.ts';
import type { BoardStore, CollapseStorage } from './store.ts';
export type NoticeKind = 'decision' | 'completed';
type NoticePreferences = Readonly<{
    decision: boolean;
    completed: boolean;
    decisionSound: boolean;
    completedSound: boolean;
    badge: boolean;
    returnOnActivate: boolean;
}>;
/**
 * How long a shown notice may still claim the next window activation.
 *
 * Electron on Windows never delivers `click` for a notification the user opens
 * from the Windows notification center (electron#49002, electron#29461); the
 * banner has to still be on screen. The app window is activated either way, so
 * a fresh enough activation is treated as that click. The window bounds the
 * false positive: coming back to DSH by any other route — the tray icon,
 * Alt+Tab — inside this window also reopens the session that notified.
 */
export declare const NOTICE_ACTIVATION_WINDOW_MS = 30000;
/**
 * How long an activation waits before it claims a notice.
 *
 * Coming back on purpose — Alt+Tab, the taskbar, the tray, or a click into the
 * window — lands input in the page within milliseconds of the activation. A
 * notification click does not, because that click was spent on the toast. The
 * gap separates the two without a delay anyone would notice.
 */
export declare const NOTICE_ACTIVATION_INPUT_GRACE_MS = 350;
/** What the page observed the last time a notification was clicked. */
export interface NoticeActivity {
    /** Epoch milliseconds of the click. */
    readonly at: number;
    /** Whether the click led to a session switch. */
    readonly ok: boolean;
    /** Why the switch did not happen, when it did not. */
    readonly error?: string;
}
/**
 * Record that a notification click reached the page.
 *
 * A click that never arrives and a click that fails look identical from the
 * outside — the window opens, the session stays put. This marker is what tells
 * them apart afterwards: the settings page shows it, so "clicking does nothing"
 * can be answered with evidence instead of another guess. Diagnostics must never
 * break the click, so every failure here is swallowed.
 *
 * @param failure - the throw that stopped the switch, or `undefined` on success.
 * @param at - click timestamp, injectable for tests.
 */
export declare function recordNoticeActivity(failure?: unknown, at?: number): void;
/** Read the last recorded click, or `undefined` when none was ever observed. */
export declare function readNoticeActivity(): NoticeActivity | undefined;
export declare function createNotificationPreferences(storage?: CollapseStorage): {
    getSnapshot: () => Readonly<{
        decision: boolean;
        completed: boolean;
        decisionSound: boolean;
        completedSound: boolean;
        badge: boolean;
        returnOnActivate: boolean;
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
/** Whether this page runs inside the DSH Desktop shell (`dsh-app://app`). */
export declare function isDesktopApp(location?: Pick<Location, 'protocol'> | undefined): boolean;
/**
 * Ask the Host half to raise the DSH Desktop window.
 *
 * A click on a system notification is delivered to the page, but an Electron
 * renderer cannot activate its own window: `window.focus()` only asks the
 * browser, and Windows' foreground lock ignores it. The Host half knows the
 * Desktop shell's process and has a way to raise it (see `window-focus.ts`), so
 * the click pings that route first and opens the session either way.
 *
 * Web pages skip the request entirely: the browser puts the tab in front on its
 * own, and there is no Host-side window to raise.
 *
 * Best-effort by contract: a failed request never blocks navigation.
 *
 * @param fetchImpl - the page's `fetch`.
 * @param location - the page location, injected by tests.
 */
export declare function requestDesktopFocus(fetchImpl?: typeof fetch | undefined, location?: Pick<Location, 'protocol'> | undefined): void;
export declare function getNotificationPermission(): NotificationPermission | 'unavailable';
export declare function canShowNotification(): boolean;
export declare function showNotification(title: string, options: NotificationOptions, open?: () => void): boolean;
export declare function watchSessionNotifications(store: BoardStore, preferences: NotificationPreferences, openSession: (id: string) => void, isReplyViewHidden?: typeof isDshInBackground, raiseWindow?: () => void, desktop?: boolean): () => void;
export declare function supportsAppBadge(): boolean;
/** A web app badge is only available on supported, installed app surfaces. */
export declare function writeAppBadge(count: number): void;
export {};
