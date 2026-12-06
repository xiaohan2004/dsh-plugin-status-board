import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createNotificationPreferences,
  isDesktopApp,
  readNoticeActivity,
  requestDesktopFocus,
  watchSessionNotifications,
} from '../src/client/notifications.ts'
import { createPendingInteractionSource } from '../src/client/pending-interactions.ts'
import { createBoardStore } from '../src/client/store.ts'
import type { SessionListLike, SessionSummaryLike } from '../src/client/session-source.ts'
import { STATUS_BOARD_FOCUS_PATH } from '../src/shared/route.ts'
import { STATUS_BOARD_TURN_ATTENTION, STATUS_BOARD_TURN_COMPLETION } from '../src/shared/turn-attention.ts'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

type Listener = () => void

/** A DOM-like target that records its listeners, so the fixture can activate. */
function eventTarget<T extends object>(base: T) {
  const listeners = new Map<string, Set<Listener>>()
  return {
    ...base,
    addEventListener(type: string, listener: Listener) {
      const set = listeners.get(type) ?? new Set<Listener>()
      set.add(listener)
      listeners.set(type, set)
    },
    removeEventListener(type: string, listener: Listener) {
      listeners.get(type)?.delete(listener)
    },
    emit(type: string) {
      for (const listener of [...(listeners.get(type) ?? [])]) listener()
    },
    listenerCount(): number {
      let total = 0
      for (const set of listeners.values()) total += set.size
      return total
    },
  }
}

function fixture(initial?: Partial<SessionSummaryLike>, focused = true, location?: Partial<Location>) {
  let listener: (() => void) | undefined
  let phase: SessionListLike['phase'] = 'ready'
  let present = true
  let row: SessionSummaryLike = { id: 'visible-session', title: 'A session', running: true, ...initial }
  let other: SessionSummaryLike | undefined
  const pending = createPendingInteractionSource()
  let pendingListener: (() => void) | undefined
  let pendingSnapshot = new Map<string, { kind: string; callId?: string }>()
  const disconnect = pending.connect({
    pendingInteractions: {
      getSnapshot: () => pendingSnapshot,
      subscribe(fn) { pendingListener = fn; return () => { pendingListener = undefined } },
    },
  })
  const state = createBoardStore({
    sessions: { list: {
      getSnapshot: () => ({ byId: present ? { row, ...(other === undefined ? {} : { other }) } : {}, phase }),
      subscribe(fn) { listener = fn; return () => { listener = undefined } },
    } },
    pendingInteractions: pending.face,
    loadConfig: async () => undefined,
  })
  const preferences = createNotificationPreferences()
  const show = vi.fn()
  const focus = vi.fn()
  const open = vi.fn()
  const raise = vi.fn()
  const doc = eventTarget({ visibilityState: 'visible' as DocumentVisibilityState, hasFocus: () => focused })
  const win = eventTarget({ focus, location })
  let last: FakeNotification | undefined
  class FakeNotification {
    static permission: NotificationPermission = 'granted'
    readonly close = vi.fn()
    onclick: (() => void) | undefined
    onclose: (() => void) | undefined
    constructor(title: string, options: NotificationOptions) {
      show(title, options)
      last = this
    }
  }
  vi.stubGlobal('document', doc)
  vi.stubGlobal('window', win)
  const saved = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => { saved.set(key, value) },
    removeItem: (key: string) => { saved.delete(key) },
  })
  vi.stubGlobal('Notification', FakeNotification)
  // The activation fallback is a Desktop-shell affordance; the tests that pass
  // a `dsh-app:` location are the ones that exercise it.
  const desktop = location?.protocol === 'dsh-app:'
  const stop = watchSessionNotifications(state, preferences, open, undefined, raise, desktop)
  return {
    doc, win, show, focus, open, raise, preferences,
    stop() { stop(); disconnect?.(); state.dispose() },
    last: () => last,
    /** Simulate the platform activating the DSH window. */
    activate() { win.emit('focus') },
    publish(changes: Partial<SessionSummaryLike>, nextOther = other) {
      row = { ...row, ...changes }
      other = nextOther
      listener?.()
    },
    list(nextPhase: SessionListLike['phase'], nextPresent = true) {
      phase = nextPhase
      present = nextPresent
      listener?.()
    },
    question(callId?: string) {
      pendingSnapshot = new Map()
      if (callId !== undefined && row.id !== undefined) {
        pendingSnapshot.set(row.id, { kind: 'question', callId })
      }
      pendingListener?.()
    },
  }
}

describe('session notifications', () => {
  it('notifies for the current session once on success without an unread flag', () => {
    const f = fixture()
    f.doc.hasFocus = () => false
    const projectionValues = { [STATUS_BOARD_TURN_COMPLETION]: 12 }
    f.publish({ running: false })
    f.publish({ projectionValues })
    f.publish({ updatedAt: Date.now(), projectionValues })
    expect(f.show).toHaveBeenCalledExactlyOnceWith('Completed unread', {
      body: 'A session', tag: 'dsh-status-board:visible-session', silent: false,
    })
    f.last()?.onclick?.()
    expect(f.focus).toHaveBeenCalledOnce()
    expect(f.raise).toHaveBeenCalledOnce()
    expect(f.open).toHaveBeenCalledExactlyOnceWith('visible-session')
    // The switch is the payload; raising the window is cosmetic and comes after.
    expect(f.open.mock.invocationCallOrder[0]).toBeLessThan(f.raise.mock.invocationCallOrder[0] ?? Number.POSITIVE_INFINITY)
    // The toast closes last: a failing close must not be able to eat the click.
    expect(f.open.mock.invocationCallOrder[0])
      .toBeLessThan(f.last()?.close.mock.invocationCallOrder[0] ?? Number.POSITIVE_INFINITY)
    f.stop()
  })

  it('sends an audible decision for a failure while minimized and honors per-type sound', () => {
    const f = fixture()
    f.doc.visibilityState = 'hidden'
    f.publish({ running: false, projectionValues: {
      [STATUS_BOARD_TURN_ATTENTION]: true, [STATUS_BOARD_TURN_COMPLETION]: null,
    } })
    expect(f.show).toHaveBeenCalledExactlyOnceWith('Needs my decision', expect.objectContaining({ silent: false }))
    f.preferences.set('completedSound', false)
    f.publish({ running: true, projectionValues: { [STATUS_BOARD_TURN_ATTENTION]: false, [STATUS_BOARD_TURN_COMPLETION]: null } })
    f.publish({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 24 } })
    expect(f.show).toHaveBeenLastCalledWith('Completed unread', expect.objectContaining({ silent: true }))
    f.stop()
  })

  it('notifies when the first successful end is published without a running snapshot', () => {
    const f = fixture({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: null } }, false)
    f.publish({ projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 } })
    expect(f.show).toHaveBeenCalledExactlyOnceWith('Completed unread', expect.anything())
    f.stop()
  })

  it('treats the first completion of an idle row without a projection as historical data', () => {
    const f = fixture({ running: false }, false)
    f.publish({ projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 5 } })
    expect(f.show).not.toHaveBeenCalled()
    f.publish({ projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 } })
    expect(f.show).toHaveBeenCalledExactlyOnceWith('Completed unread', expect.anything())
    f.stop()
  })

  it('keeps foreground changes quiet and does not replay them on blur', () => {
    const f = fixture()
    f.publish({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 } })
    f.doc.hasFocus = () => false
    f.publish({ title: 'Renamed session' })
    expect(f.show).not.toHaveBeenCalled()
    f.stop()
  })

  it('alerts only for the other session when both finish together in the foreground', () => {
    const f = fixture({ retainedBy: { mainView: 1 } })
    const other = { id: 'other-session', title: 'Another session', running: true, retainedBy: {} }
    const projectionValues = { [STATUS_BOARD_TURN_COMPLETION]: 12 }
    f.publish({}, other)
    f.publish({ running: false, projectionValues }, { ...other, running: false, projectionValues })

    expect(f.show).toHaveBeenCalledExactlyOnceWith('Completed unread', expect.objectContaining({
      body: 'Another session',
    }))
    f.last()?.onclick?.()
    expect(f.open).toHaveBeenCalledExactlyOnceWith('other-session')

    f.publish({ retainedBy: {} }, { ...other, running: false, retainedBy: { mainView: 1 }, projectionValues })
    expect(f.show).toHaveBeenCalledOnce()
    f.stop()
  })

  it('alerts for a decision in another session while DSH has focus', () => {
    const f = fixture({ id: 'other-session', retainedBy: {} })
    f.question('call-1')
    expect(f.show).toHaveBeenCalledExactlyOnceWith('Needs my decision', expect.anything())
    f.stop()
  })

  it('does not replay the first snapshot or a completion seen while its type was disabled', () => {
    const f = fixture({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 5 } }, false)
    expect(f.show).not.toHaveBeenCalled()
    f.preferences.set('completed', false)
    f.publish({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 } })
    f.preferences.set('completed', true)
    f.publish({ title: 'Renamed session' })
    expect(f.show).not.toHaveBeenCalled()
    f.publish({ projectionValues: { [STATUS_BOARD_TURN_ATTENTION]: true } })
    expect(f.show).toHaveBeenCalledExactlyOnceWith('Needs my decision', expect.anything())
    f.stop()
  })

  it('does not repeat a completion when the projection steps back to an older sequence', () => {
    const f = fixture(undefined, false)
    for (const sequence of [12, 5, 12, 18]) {
      f.publish({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: sequence } })
    }
    expect(f.show).toHaveBeenCalledTimes(2)
    f.stop()
  })

  it('fits Windows desktop UUID tags and still opens the original conversation', () => {
    const id = '2692893f-6e90-4882-8881-da1462b3e677'
    const otherId = '2692893f-6e90-4882-8881-da1462b3e678'
    const f = fixture({ id }, false, { origin: 'null', protocol: 'dsh-app:', host: 'app' })
    const projectionValues = { [STATUS_BOARD_TURN_COMPLETION]: 12 }
    f.publish({ running: false, projectionValues })
    f.publish({ projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 18 } })
    f.last()?.onclick?.()
    expect(f.open).toHaveBeenCalledExactlyOnceWith(id)
    f.publish({ id: otherId, running: true, projectionValues: undefined })
    f.publish({ running: false, projectionValues })
    const tags = f.show.mock.calls.map(([, options]) => options.tag)
    expect(tags).toHaveLength(3)
    expect(tags[0]).toBe(tags[1])
    expect(tags[0]).not.toBe(tags[2])
    for (const tag of tags) {
      expect(typeof tag).toBe('string')
      expect(`n#dsh-app://app#${tag}`.length).toBeLessThanOrEqual(64)
    }
    f.stop()
  })

  it('omits the optional tag if the origin leaves insufficient space', () => {
    const f = fixture(undefined, false, { origin: `https://${'a'.repeat(60)}.test`, protocol: 'https:' })
    f.publish({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 } })
    expect(f.show).toHaveBeenCalledExactlyOnceWith('Completed unread', { body: 'A session', silent: false })
    f.stop()
  })

  it('remembers the same completion across loading, missing rows and stale data', () => {
    const f = fixture(undefined, false)
    f.publish({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 } })
    f.list('pending', false)
    f.publish({ projectionValues: undefined })
    f.list('ready')
    f.list('ready', false)
    f.publish({ running: true })
    f.list('ready')
    f.publish({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 } })
    f.publish({ projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 18 } })
    expect(f.show).toHaveBeenCalledTimes(2)
    f.stop()
  })

  it('alerts once when the same question moves from the Session UI to the Host projection', () => {
    const f = fixture(undefined, false)
    f.question('call-1')
    f.question()
    f.publish({ projectionValues: { userQuestions: { active: [{
      callId: 'call-1', state: 'continued', questions: [{ id: 'one', question: 'Continue?' }],
    }] } } })
    f.publish({ projectionValues: undefined })
    f.question('call-1')
    expect(f.show).toHaveBeenCalledTimes(1)
    f.question()
    f.question('call-2')
    expect(f.show).toHaveBeenCalledTimes(2)
    f.stop()
  })

  it('absorbs rapid replays of a decision without an identity and rearms later', () => {
    const now = vi.spyOn(Date, 'now').mockReturnValue(100_000)
    const f = fixture(undefined, false)
    const failure = { running: false, projectionValues: { [STATUS_BOARD_TURN_ATTENTION]: true } }
    f.publish(failure)
    now.mockReturnValue(160_000)
    f.publish({ projectionValues: undefined })
    now.mockReturnValue(160_500)
    f.publish(failure)
    expect(f.show).toHaveBeenCalledTimes(1)
    f.publish({ running: true, projectionValues: undefined })
    now.mockReturnValue(163_000)
    f.publish(failure)
    expect(f.show).toHaveBeenCalledTimes(2)
    f.stop()
  })
})

describe('desktop notification activation fallback', () => {
  const DESKTOP = { origin: 'null', protocol: 'dsh-app:', host: 'app' } as Partial<Location>
  const completion = { [STATUS_BOARD_TURN_COMPLETION]: 12 }

  it('opens the notified session when the window is activated after the banner is gone', () => {
    vi.useFakeTimers()
    const f = fixture(undefined, false, DESKTOP)
    f.publish({ running: false, projectionValues: completion })
    expect(f.show).toHaveBeenCalledOnce()
    vi.advanceTimersByTime(20_000)
    f.activate()
    // The switch waits out the input grace so a return on purpose can cancel it.
    expect(f.open).not.toHaveBeenCalled()
    vi.advanceTimersByTime(400)
    expect(f.open).toHaveBeenCalledExactlyOnceWith('visible-session')
    // The window is already in front; nothing has to raise it on this path.
    expect(f.raise).not.toHaveBeenCalled()
    // One notice claims one activation.
    f.activate()
    vi.advanceTimersByTime(400)
    expect(f.open).toHaveBeenCalledOnce()
    f.stop()
  })

  it('does not switch when the user comes back to keep working', () => {
    vi.useFakeTimers()
    const f = fixture(undefined, false, DESKTOP)
    f.publish({ running: false, projectionValues: completion })
    f.activate()
    f.win.emit('pointerdown')
    vi.advanceTimersByTime(1_000)
    expect(f.open).not.toHaveBeenCalled()
    // That return consumed the notice, so a later activation must not take it.
    f.activate()
    vi.advanceTimersByTime(1_000)
    expect(f.open).not.toHaveBeenCalled()
    f.stop()
  })

  it('ignores an activation that arrives after the notice window', () => {
    vi.useFakeTimers()
    const f = fixture(undefined, false, DESKTOP)
    f.publish({ running: false, projectionValues: completion })
    vi.advanceTimersByTime(31_000)
    f.activate()
    vi.advanceTimersByTime(1_000)
    expect(f.open).not.toHaveBeenCalled()
    f.stop()
  })

  it('honors the opt-out', () => {
    const f = fixture(undefined, false, DESKTOP)
    f.publish({ running: false, projectionValues: completion })
    f.preferences.set('returnOnActivate', false)
    f.activate()
    expect(f.open).not.toHaveBeenCalled()
    f.stop()
  })

  it('never arms the fallback outside the desktop shell', () => {
    const f = fixture(undefined, false)
    f.publish({ running: false, projectionValues: completion })
    expect(f.win.listenerCount()).toBe(0)
    f.activate()
    expect(f.open).not.toHaveBeenCalled()
    f.stop()
  })

  it('does not reopen a notice the banner click already handled', () => {
    const f = fixture(undefined, false, DESKTOP)
    f.publish({ running: false, projectionValues: completion })
    f.last()?.onclick?.()
    f.activate()
    expect(f.open).toHaveBeenCalledOnce()
    f.stop()
  })

  it('reports a failing switch and still raises the window', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const f = fixture(undefined, false)
    f.open.mockImplementation(() => { throw new Error('sessions.retain: unknown session') })
    f.publish({ running: false, projectionValues: completion })
    expect(() => f.last()?.onclick?.()).not.toThrow()
    expect(f.raise).toHaveBeenCalledOnce()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('notification click failed'), expect.any(Error))
    f.stop()
  })
})

describe('notification click diagnostics', () => {
  const completion = { [STATUS_BOARD_TURN_COMPLETION]: 12 }

  it('records that a click reached the page and switched', () => {
    const f = fixture(undefined, false)
    f.publish({ running: false, projectionValues: completion })
    f.last()?.onclick?.()
    expect(readNoticeActivity()).toMatchObject({ ok: true })
    f.stop()
  })

  it('records a click that could no longer switch because the page was replaced', () => {
    const f = fixture(undefined, false)
    f.publish({ running: false, projectionValues: completion })
    const notice = f.last()
    f.stop()
    notice?.onclick?.()
    expect(readNoticeActivity()).toMatchObject({ ok: false })
    expect(readNoticeActivity()?.error).toContain('reloaded')
  })
})

describe('desktop window focus', () => {
  const desktop = { protocol: 'dsh-app:' } as Pick<Location, 'protocol'>
  const web = { protocol: 'https:' } as Pick<Location, 'protocol'>

  it('only treats the dsh-app origin as the desktop shell', () => {
    expect(isDesktopApp(desktop)).toBe(true)
    expect(isDesktopApp(web)).toBe(false)
    expect(isDesktopApp(undefined)).toBe(false)
  })

  it('posts a JSON focus request from the desktop page', async () => {
    const fetchImpl = vi.fn(async () => new Response('{}', { status: 202 }))
    requestDesktopFocus(fetchImpl as unknown as typeof fetch, desktop)
    expect(fetchImpl).toHaveBeenCalledExactlyOnceWith(STATUS_BOARD_FOCUS_PATH, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'same-origin',
    })
    await Promise.resolve()
  })

  it('never asks the Host to raise a window from a web page', () => {
    const fetchImpl = vi.fn()
    requestDesktopFocus(fetchImpl as unknown as typeof fetch, web)
    requestDesktopFocus(fetchImpl as unknown as typeof fetch, undefined)
    requestDesktopFocus(undefined, desktop)
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('swallows a failed or unavailable request', async () => {
    const rejected = vi.fn(async () => { throw new Error('offline') })
    expect(() => requestDesktopFocus(rejected as unknown as typeof fetch, desktop)).not.toThrow()
    await Promise.resolve()
    const throwing = vi.fn(() => { throw new Error('no fetch') })
    expect(() => requestDesktopFocus(throwing as unknown as typeof fetch, desktop)).not.toThrow()
  })
})
