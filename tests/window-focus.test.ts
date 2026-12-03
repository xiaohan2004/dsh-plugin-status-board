/**
 * Host half: raising the Desktop window after a notification click.
 *
 * The helper is a Windows PowerShell command; these tests pin the guard rails
 * (platform, parent PID, throttle) and the encoded command's content without
 * ever starting a process.
 */
import { describe, expect, it, vi } from 'vitest'
import {
  buildFocusArgs,
  createDesktopFocus,
  DESKTOP_FOCUS_MIN_INTERVAL_MS,
  type FocusChild,
} from '../src/window-focus.ts'

/** Decode the `-EncodedCommand` payload of a built argument list. */
function scriptOf(args: readonly string[]): string {
  const index = args.indexOf('-EncodedCommand')
  expect(index).toBeGreaterThanOrEqual(0)
  const encoded = args[index + 1]
  expect(typeof encoded).toBe('string')
  return Buffer.from(encoded ?? '', 'base64').toString('utf16le')
}

/** A `.cmd`-line length ceiling Windows still accepts. */
const COMMAND_LINE_LIMIT = 32_767

function fakeSpawn() {
  const calls: Array<{ command: string; args: readonly string[]; options: unknown }> = []
  const children: FakeChild[] = []
  const spawn = (command: string, args: readonly string[], options: unknown): FocusChild => {
    calls.push({ command, args, options })
    const child = new FakeChild()
    children.push(child)
    return child
  }
  return { spawn, calls, children }
}

class FakeChild implements FocusChild {
  killed = false
  private readonly listeners = new Map<string, Array<(...values: unknown[]) => void>>()

  once(event: 'error' | 'exit', listener: (...values: unknown[]) => void): this {
    const list = this.listeners.get(event) ?? []
    list.push(listener)
    this.listeners.set(event, list)
    return this
  }

  unref(): void {}

  kill(): boolean {
    this.killed = true
    return true
  }

  emitExit(): void {
    for (const listener of this.listeners.get('exit') ?? []) listener()
  }

  emitError(error: Error): void {
    for (const listener of this.listeners.get('error') ?? []) listener(error)
  }
}

describe('buildFocusArgs', () => {
  it('runs Windows PowerShell with an encoded, profile-free command', () => {
    const args = buildFocusArgs(4321)
    expect(args.slice(0, 4)).toEqual(['-NoLogo', '-NoProfile', '-NonInteractive', '-EncodedCommand'])
    expect(args).toHaveLength(5)
    expect(args.join(' ')).not.toContain('-File')
  })

  it('embeds the parent PID in a script that finds and raises its window', () => {
    const script = scriptOf(buildFocusArgs(4321))
    expect(script).toContain('DshStatusBoardWindowFocus')
    expect(script).toContain('::Find(4321)')
    expect(script).toContain('SetForegroundWindow')
    expect(script).toContain('AttachThreadInput')
    expect(script).toContain('ShowWindow')
  })

  it('stays well inside the Windows command-line limit', () => {
    // Node passes the argument list to CreateProcess directly (no cmd.exe), so
    // the applicable ceiling is 32,767 characters, not 8,191.
    expect(buildFocusArgs(2_147_483_647).join(' ').length).toBeLessThan(COMMAND_LINE_LIMIT / 2)
  })

  it('rejects a PID that cannot belong to the Desktop shell', () => {
    for (const pid of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => buildFocusArgs(pid)).toThrow(RangeError)
    }
  })
})

describe('createDesktopFocus', () => {
  const windows = { platform: 'win32', parentPid: 4321 }

  it('spawns one hidden, detached helper per raise', () => {
    const fake = fakeSpawn()
    const focus = createDesktopFocus({ ...windows, spawn: fake.spawn, now: () => 10_000 })
    expect(focus.raise()).toBe(true)
    expect(fake.calls).toHaveLength(1)
    expect(fake.calls[0]?.command).toBe('powershell.exe')
    expect(fake.calls[0]?.options).toEqual({ windowsHide: true, stdio: 'ignore' })
  })

  it('does nothing away from Windows', () => {
    const fake = fakeSpawn()
    const focus = createDesktopFocus({ platform: 'darwin', parentPid: 4321, spawn: fake.spawn })
    expect(focus.raise()).toBe(false)
    expect(fake.calls).toHaveLength(0)
  })

  it('does nothing without a parent process to raise', () => {
    const fake = fakeSpawn()
    for (const parentPid of [0, -3, 1.25]) {
      const focus = createDesktopFocus({ platform: 'win32', parentPid, spawn: fake.spawn })
      expect(focus.raise(), String(parentPid)).toBe(false)
    }
    expect(fake.calls).toHaveLength(0)
  })

  it('throttles a burst of clicks into one helper launch', () => {
    const fake = fakeSpawn()
    let clock = 1_000
    const focus = createDesktopFocus({ ...windows, spawn: fake.spawn, now: () => clock })
    expect(focus.raise()).toBe(true)
    clock += DESKTOP_FOCUS_MIN_INTERVAL_MS - 1
    expect(focus.raise()).toBe(false)
    clock += 1
    expect(focus.raise()).toBe(true)
    expect(fake.calls).toHaveLength(2)
  })

  it('survives a spawner that throws and a child that emits an error', () => {
    const focus = createDesktopFocus({
      ...windows,
      spawn: () => { throw new Error('spawn EPERM') },
      now: () => 5_000,
    })
    expect(() => focus.raise()).not.toThrow()
    expect(focus.raise()).toBe(false)

    const children = fakeSpawn()
    const withChild = createDesktopFocus({ ...windows, spawn: children.spawn, now: () => 6_000 })
    expect(withChild.raise()).toBe(true)
    expect(() => children.children[0]?.emitError(new Error('boom'))).not.toThrow()
  })

  it('kills a helper that never exits', () => {
    vi.useFakeTimers()
    try {
      const fake = fakeSpawn()
      const focus = createDesktopFocus({ ...windows, spawn: fake.spawn, timeoutMs: 1_000 })
      focus.raise()
      expect(fake.children[0]?.killed).toBe(false)
      vi.advanceTimersByTime(1_000)
      expect(fake.children[0]?.killed).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps the live timer while the helper runs and clears it on exit', () => {
    vi.useFakeTimers()
    try {
      const fake = fakeSpawn()
      const focus = createDesktopFocus({ ...windows, spawn: fake.spawn, timeoutMs: 1_000 })
      focus.raise()
      fake.children[0]?.emitExit()
      vi.advanceTimersByTime(2_000)
      expect(fake.children[0]?.killed).toBe(false)
    } finally {
      vi.useRealTimers()
    }
  })
})
