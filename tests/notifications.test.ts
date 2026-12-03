import { afterEach, describe, expect, it, vi } from 'vitest'
import { createNotificationPreferences, watchBackgroundNotifications } from '../src/client/notifications.ts'
import { createBoardStore } from '../src/client/store.ts'
import type { SessionSummaryLike } from '../src/client/session-source.ts'
import { STATUS_BOARD_TURN_ATTENTION, STATUS_BOARD_TURN_COMPLETION } from '../src/shared/turn-attention.ts'

afterEach(() => vi.unstubAllGlobals())

function fixture(initial?: Partial<SessionSummaryLike>, focused = true) {
  let listener: (() => void) | undefined
  let row: SessionSummaryLike = { id: 'visible-session', title: 'A session', running: true, ...initial }
  const state = createBoardStore({
    sessions: { list: {
      getSnapshot: () => ({ byId: { row }, phase: 'ready' }),
      subscribe(fn) { listener = fn; return () => { listener = undefined } },
    } },
    loadConfig: async () => undefined,
  })
  const preferences = createNotificationPreferences()
  const show = vi.fn()
  const focus = vi.fn()
  const open = vi.fn()
  const doc = { visibilityState: 'visible', hasFocus: () => focused }
  let last: FakeNotification | undefined
  class FakeNotification {
    static permission: NotificationPermission = 'granted'
    readonly close = vi.fn()
    onclick: (() => void) | undefined
    constructor(title: string, options: NotificationOptions) {
      show(title, options)
      last = this
    }
  }
  vi.stubGlobal('document', doc)
  vi.stubGlobal('window', { focus })
  vi.stubGlobal('Notification', FakeNotification)
  const stop = watchBackgroundNotifications(state, preferences, open)
  return {
    doc, show, focus, open, preferences, stop,
    last: () => last,
    publish(changes: Partial<SessionSummaryLike>) {
      row = { ...row, ...changes }
      listener?.()
    },
  }
}

describe('background notifications', () => {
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
    expect(f.open).toHaveBeenCalledExactlyOnceWith('visible-session')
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
})
