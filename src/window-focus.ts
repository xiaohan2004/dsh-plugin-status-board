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

import { spawn } from 'node:child_process'

/** Options this module passes to the child-process spawner. */
export interface FocusSpawnOptions {
  readonly windowsHide: boolean
  readonly stdio: 'ignore'
}

/** The slice of `ChildProcess` this module touches. */
export interface FocusChild {
  once?(event: 'error' | 'exit', listener: (...args: unknown[]) => void): unknown
  unref?(): void
  kill?(): boolean
}

/** Child-process spawner, injectable for tests. */
export type FocusSpawn = (
  command: string,
  args: readonly string[],
  options: FocusSpawnOptions,
) => FocusChild

/** Collaborators and limits of {@link createDesktopFocus}. */
export interface DesktopFocusOptions {
  /** `process.platform` stand-in; the helper only exists on Windows. */
  readonly platform?: string
  /** PID whose top-level window should be raised. Defaults to `process.ppid`. */
  readonly parentPid?: number
  /** Child-process spawner. Defaults to `child_process.spawn`. */
  readonly spawn?: FocusSpawn
  /** Clock, so tests can exercise the throttle without waiting. */
  readonly now?: () => number
  /** Minimum gap between two helper launches, in milliseconds. */
  readonly minIntervalMs?: number
  /** Upper bound on one helper run before it is killed, in milliseconds. */
  readonly timeoutMs?: number
}

/** The command that is raised from the notification click, once per plugin. */
export interface DesktopFocus {
  /**
   * Ask Windows to raise the Desktop window.
   * @returns `true` when a helper was launched, `false` when the host cannot or
   *   should not raise a window (wrong platform, no parent, throttled, spawn
   *   failure).
   */
  raise(): boolean
}

const POWERSHELL = 'powershell.exe'
const DEFAULT_MIN_INTERVAL_MS = 750
const DEFAULT_TIMEOUT_MS = 10_000
const C_SHARP_CLASS = 'DshStatusBoardWindowFocus'

/**
 * Default throttle window.
 *
 * One click is one request; a burst (double click, keyboard activation plus a
 * click) must not spawn a process per event while the first helper is still
 * starting PowerShell.
 */
export const DESKTOP_FOCUS_MIN_INTERVAL_MS = DEFAULT_MIN_INTERVAL_MS

/**
 * Build the encoded Windows PowerShell command that raises `parentPid`'s window.
 *
 * The script is plain ASCII and is passed with `-EncodedCommand`, so no file is
 * written and the machine's script execution policy is not involved.
 *
 * @param parentPid - the Desktop shell's process ID (the Host process's parent).
 * @returns the full argument list, including the base64 command.
 */
export function buildFocusArgs(parentPid: number): string[] {
  if (!Number.isSafeInteger(parentPid) || parentPid <= 0) {
    throw new RangeError('desktop focus: parent PID must be a positive integer')
  }
  const script = `$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
using System.Text;

public static class ${C_SHARP_CLASS}
{
  private delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

  [DllImport("user32.dll")]
  private static extern bool EnumWindows(EnumWindowsProc callback, IntPtr lParam);
  [DllImport("user32.dll")]
  private static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);
  [DllImport("user32.dll")]
  private static extern uint GetWindowThreadProcessId(IntPtr hWnd, IntPtr processId);
  [DllImport("user32.dll")]
  private static extern IntPtr GetWindow(IntPtr hWnd, uint command);
  [DllImport("user32.dll")]
  private static extern bool IsWindowVisible(IntPtr hWnd);
  [DllImport("user32.dll")]
  private static extern bool IsIconic(IntPtr hWnd);
  [DllImport("user32.dll")]
  private static extern bool ShowWindow(IntPtr hWnd, int command);
  [DllImport("user32.dll")]
  private static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")]
  private static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")]
  private static extern bool BringWindowToTop(IntPtr hWnd);
  [DllImport("user32.dll")]
  private static extern bool AttachThreadInput(uint attach, uint attachTo, bool doAttach);
  [DllImport("kernel32.dll")]
  private static extern uint GetCurrentThreadId();
  [DllImport("user32.dll", CharSet = CharSet.Unicode)]
  private static extern int GetWindowTextLength(IntPtr hWnd);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)]
  private static extern int GetClassName(IntPtr hWnd, StringBuilder text, int max);
  [DllImport("user32.dll")]
  private static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);
  [DllImport("user32.dll")]
  private static extern void SwitchToThisWindow(IntPtr hWnd, bool altTab);

  [StructLayout(LayoutKind.Sequential)]
  private struct RECT
  {
    public int Left;
    public int Top;
    public int Right;
    public int Bottom;
  }

  // Prefer a titled Electron browser window; a stale hidden helper window (or
  // the tray icon's message window) must never win over the real one.
  public static IntPtr Find(int processId)
  {
    IntPtr best = IntPtr.Zero;
    int bestScore = -1;
    long bestArea = -1;
    EnumWindows(delegate(IntPtr hWnd, IntPtr lParam)
    {
      uint owner;
      GetWindowThreadProcessId(hWnd, out owner);
      if (owner != (uint)processId) return true;
      if (GetWindow(hWnd, 4) != IntPtr.Zero) return true;
      var className = new StringBuilder(64);
      GetClassName(hWnd, className, 64);
      int score = 0;
      if (className.ToString() == "Chrome_WidgetWin_1") score += 4;
      if (GetWindowTextLength(hWnd) > 0) score += 2;
      if (IsWindowVisible(hWnd)) score += 1;
      RECT rect;
      GetWindowRect(hWnd, out rect);
      long area = (long)(rect.Right - rect.Left) * (rect.Bottom - rect.Top);
      if (score > bestScore || (score == bestScore && area > bestArea))
      {
        best = hWnd;
        bestScore = score;
        bestArea = area;
      }
      return true;
    }, IntPtr.Zero);
    return best;
  }

  public static bool Raise(IntPtr hWnd)
  {
    if (hWnd == IntPtr.Zero) return false;
    if (IsIconic(hWnd)) ShowWindow(hWnd, 9);
    if (!IsWindowVisible(hWnd)) ShowWindow(hWnd, 5);
    uint foregroundThread = GetWindowThreadProcessId(GetForegroundWindow(), IntPtr.Zero);
    uint currentThread = GetCurrentThreadId();
    bool attached = foregroundThread != 0 && AttachThreadInput(currentThread, foregroundThread, true);
    BringWindowToTop(hWnd);
    bool raised = SetForegroundWindow(hWnd);
    if (attached) AttachThreadInput(currentThread, foregroundThread, false);
    if (!raised)
    {
      SwitchToThisWindow(hWnd, true);
      raised = GetForegroundWindow() == hWnd;
    }
    return raised;
  }
}
'@
$target = [${C_SHARP_CLASS}]::Find(${parentPid})
if ($target -ne [IntPtr]::Zero) { [void][${C_SHARP_CLASS}]::Raise($target) }
`
  return [
    '-NoLogo',
    '-NoProfile',
    '-NonInteractive',
    '-EncodedCommand',
    Buffer.from(script, 'utf16le').toString('base64'),
  ]
}

/**
 * Create the per-activation focus action.
 *
 * @param options - platform, parent PID, spawner, clock, and limits.
 * @returns an object whose `raise()` launches at most one helper per interval.
 */
export function createDesktopFocus(options: DesktopFocusOptions = {}): DesktopFocus {
  const platform = options.platform ?? process.platform
  const parentPid = options.parentPid ?? process.ppid
  const spawnImpl = options.spawn ?? (spawn as unknown as FocusSpawn)
  const now = options.now ?? Date.now
  const minIntervalMs = options.minIntervalMs ?? DEFAULT_MIN_INTERVAL_MS
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  let lastLaunchedAt: number | undefined

  return {
    raise(): boolean {
      if (platform !== 'win32') return false
      if (!Number.isSafeInteger(parentPid) || parentPid <= 0) return false
      const at = now()
      if (lastLaunchedAt !== undefined && at - lastLaunchedAt < minIntervalMs) return false
      let args: string[]
      try {
        args = buildFocusArgs(parentPid)
      } catch {
        return false
      }
      lastLaunchedAt = at
      try {
        const child = spawnImpl(POWERSHELL, args, { windowsHide: true, stdio: 'ignore' })
        child.once?.('error', () => {})
        const timer = setTimeout(() => {
          try {
            child.kill?.()
          } catch {
            // The helper already exited; nothing to stop.
          }
        }, timeoutMs)
        timer.unref?.()
        child.once?.('exit', () => clearTimeout(timer))
        child.unref?.()
        return true
      } catch {
        // Without a usable PowerShell the session still opens, just unfocused.
        return false
      }
    },
  }
}
