/**
 * Raise the DSH Desktop window after a notification click.
 *
 * Why this lives on the Host half
 * ───────────────────────────────
 * A renderer cannot bring an Electron window to the foreground. `window.focus()`
 * asks the browser for focus, and Windows' foreground lock refuses a
 * `SetForegroundWindow` from a process that did not receive the last input
 * event — the toast click is delivered to the page over IPC, not as a window
 * activation. The DSH Desktop shell exposes no focus channel to plugins
 * (its main process only focuses itself for `dsh://open`, the tray icon, and a
 * second launch), so the page has no way to ask for one.
 *
 * The Host half runs as a Node process whose parent is the Desktop shell's main
 * process, so it can ask Windows to raise that process's main window. The
 * helper is a short Windows PowerShell command:
 *
 * 1. find the shell's top-level window (largest Electron browser window of the
 *    parent process, visible or hidden in the tray),
 * 2. restore/show it when needed,
 * 3. `AttachThreadInput` to the foreground thread before `SetForegroundWindow`
 *    — the long-standing workaround for the foreground lock that a page's own
 *    focus request runs into — with `SwitchToThisWindow` as a fallback.
 *
 * Everything is best-effort: a missing window, a policy that forbids
 * PowerShell, or a non-Windows host returns `false` and the session still opens
 * in the background exactly as before.
 *
 * The Client half only calls this from `dsh-app:` pages (the Desktop shell), so
 * a browser deployment never reaches it.
 * @module dsh-plugin-status-board/window-focus
 */
/** Options this module passes to the child-process spawner. */
export interface FocusSpawnOptions {
    readonly windowsHide: boolean;
    readonly stdio: 'ignore';
}
/** The slice of `ChildProcess` this module touches. */
export interface FocusChild {
    once?(event: 'error' | 'exit', listener: (...args: unknown[]) => void): unknown;
    unref?(): void;
    kill?(): boolean;
}
/** Child-process spawner, injectable for tests. */
export type FocusSpawn = (command: string, args: readonly string[], options: FocusSpawnOptions) => FocusChild;
/** Collaborators and limits of {@link createDesktopFocus}. */
export interface DesktopFocusOptions {
    /** `process.platform` stand-in; the helper only exists on Windows. */
    readonly platform?: string;
    /** PID whose top-level window should be raised. Defaults to `process.ppid`. */
    readonly parentPid?: number;
    /** Child-process spawner. Defaults to `child_process.spawn`. */
    readonly spawn?: FocusSpawn;
    /** Clock, so tests can exercise the throttle without waiting. */
    readonly now?: () => number;
    /** Minimum gap between two helper launches, in milliseconds. */
    readonly minIntervalMs?: number;
    /** Upper bound on one helper run before it is killed, in milliseconds. */
    readonly timeoutMs?: number;
}
/** The command that is raised from the notification click, once per plugin. */
export interface DesktopFocus {
    /**
     * Ask Windows to raise the Desktop window.
     * @returns `true` when a helper was launched, `false` when the host cannot or
     *   should not raise a window (wrong platform, no parent, throttled, spawn
     *   failure).
     */
    raise(): boolean;
}
/**
 * Default throttle window.
 *
 * One click is one request; a burst (double click, keyboard activation plus a
 * click) must not spawn a process per event while the first helper is still
 * starting PowerShell.
 */
export declare const DESKTOP_FOCUS_MIN_INTERVAL_MS = 750;
/**
 * Build the encoded Windows PowerShell command that raises `parentPid`'s window.
 *
 * The script is plain ASCII and is passed with `-EncodedCommand`, so no file is
 * written and the machine's script execution policy is not involved.
 *
 * @param parentPid - the Desktop shell's process ID (the Host process's parent).
 * @returns the full argument list, including the base64 command.
 */
export declare function buildFocusArgs(parentPid: number): string[];
/**
 * Create the per-activation focus action.
 *
 * @param options - platform, parent PID, spawner, clock, and limits.
 * @returns an object whose `raise()` launches at most one helper per interval.
 */
export declare function createDesktopFocus(options?: DesktopFocusOptions): DesktopFocus;
