/**
 * @vitest-environment jsdom
 *
 * The completion-unread rules.
 *
 * The interesting cases are not "is the flag true" but the boundaries: a status
 * map that arrives from a shell without the field, ids the map does not know, and
 * a header count that must not exceed the rows actually listed.
 */
import { act, createElement, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  countCompletionUnread,
  createHiddenCompletionSource,
  isCompletionUnread,
  type SessionStatusLike,
  type SessionStatusMap,
  type UseSessionStatus,
  useSessionStatusMap,
} from '../src/client/completion-unread.ts'
import { apply, type ClientContext } from '../src/client/index.tsx'
import type { SessionListLike, SessionSummaryLike } from '../src/client/session-source.ts'
import { createBoardStore } from '../src/client/store.ts'
import { STATUS_BOARD_TURN_COMPLETION } from '../src/shared/turn-attention.ts'

afterEach(() => {
  document.body.replaceChildren()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function statuses(...entries: [string, SessionStatusLike][]): SessionStatusMap {
  return new Map(entries)
}

describe('isCompletionUnread', () => {
  it('is true only when the platform says so', () => {
    const map = statuses(['a', { completionUnread: true }], ['b', { completionUnread: false }])
    expect(isCompletionUnread(map, 'a')).toBe(true)
    expect(isCompletionUnread(map, 'b')).toBe(false)
  })

  it('treats a missing field as not unread', () => {
    // The shell may publish a status entry that only carries `running`; reading
    // truthiness off `undefined` would mark every such session unread.
    const map = statuses(['a', {}])
    expect(isCompletionUnread(map, 'a')).toBe(false)
  })

  it('treats an unknown session as not unread', () => {
    expect(isCompletionUnread(statuses(), 'missing')).toBe(false)
  })

  it('does not treat a non-boolean as unread', () => {
    const odd = statuses(['a', { completionUnread: 'yes' as unknown as boolean }])
    expect(isCompletionUnread(odd, 'a')).toBe(false)
  })
})

describe('countCompletionUnread', () => {
  const map = statuses(
    ['a', { completionUnread: true }],
    ['b', { completionUnread: true }],
    ['c', { completionUnread: false }],
    // present in the platform map but not on this board
    ['other', { completionUnread: true }],
  )

  it('counts only the entries it is given', () => {
    // Counting the whole map would report unread work the board does not list -
    // for example sessions filtered out by the search box.
    expect(countCompletionUnread(map, [{ id: 'a' }, { id: 'c' }])).toBe(1)
  })

  it('counts several unread entries', () => {
    expect(countCompletionUnread(map, [{ id: 'a' }, { id: 'b' }])).toBe(2)
  })

  it('returns zero for an empty list', () => {
    expect(countCompletionUnread(map, [])).toBe(0)
  })

  it('returns zero when the map is empty', () => {
    expect(countCompletionUnread(new Map(), [{ id: 'a' }, { id: 'b' }])).toBe(0)
  })

  it('never exceeds the number of entries', () => {
    const entries = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
    expect(countCompletionUnread(map, entries)).toBeLessThanOrEqual(entries.length)
  })
})

function observable<T>(initial: T) {
  let snapshot = initial
  const listeners = new Set<() => void>()
  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    publish(next: T) {
      snapshot = next
      for (const listener of listeners) listener()
    },
  }
}

function completionFixture(initialPanel: string | null = null, initial?: Partial<SessionSummaryLike>) {
  const focus = vi.spyOn(document, 'hasFocus').mockReturnValue(true)
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
  let row: SessionSummaryLike = { id: 'session', running: true, retainedBy: { mainView: 1 }, ...initial }
  const list = observable<SessionListLike>({ byId: { session: row }, phase: 'ready' })
  const panel = observable<{ activePanelId: string | null }>({ activePanelId: initialPanel })
  const store = createBoardStore({ sessions: { list }, loadConfig: async () => undefined })
  const completion = createHiddenCompletionSource(store)
  const stop = completion.start()
  const disconnect = completion.connectPanel(panel)
  return {
    source: completion.source,
    focus,
    visibility,
    show(activePanelId: string | null) { panel.publish({ activePanelId }) },
    update(changes: Partial<SessionSummaryLike>) {
      row = { ...row, ...changes }
      list.publish({ byId: { session: row }, phase: 'ready' })
    },
    dispose() { disconnect(); stop(); store.dispose() },
  }
}

describe('completions with the reply view hidden', () => {
  it('adds a retained session to the board while Quick Chat is shown and clears it when the session is shown', () => {
    const f = completionFixture()
    f.show('dsh-quick-chat')
    f.update({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 } })

    const nativeStatuses = statuses(['session', { completionUnread: false }], ['other', { completionUnread: true }])
    function Count() {
      const merged = useSessionStatusMap(select => select(nativeStatuses), f.source)
      return createElement('output', null, countCompletionUnread(merged, [{ id: 'session' }, { id: 'other' }]))
    }
    expect(renderToStaticMarkup(createElement(Count))).toBe('<output>2</output>')
    expect(isCompletionUnread(nativeStatuses, 'session')).toBe(false)

    f.update({ retainedBy: { mainView: 0 } })
    f.show(null)
    expect(f.source.getSnapshot()).toEqual(new Set(['session']))
    f.update({ retainedBy: { mainView: 1 } })
    expect(renderToStaticMarkup(createElement(Count))).toBe('<output>1</output>')
    f.dispose()
  })

  it('keeps the unread marker if the successful end arrives before the running flag settles', () => {
    const f = completionFixture('plugins')
    f.update({ projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 } })
    f.update({ title: 'Updated title' })
    f.update({ running: false })
    expect(f.source.getSnapshot()).toEqual(new Set(['session']))
    f.update({ running: true })
    expect(f.source.getSnapshot().size).toBe(0)
    f.dispose()
  })

  it('does not mark a completion in an already visible conversation when a global panel opens later', () => {
    const f = completionFixture()
    f.update({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 } })
    f.show('dsh-quick-chat')
    expect(f.source.getSnapshot().size).toBe(0)
    f.dispose()
  })

  it('leaves previously completed and unretained sessions to the native unread state', () => {
    const f = completionFixture('dsh-quick-chat', {
      running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 },
    })
    expect(f.source.getSnapshot().size).toBe(0)
    f.update({ running: true, retainedBy: { mainView: 0 } })
    f.update({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 18 } })
    expect(f.source.getSnapshot().size).toBe(0)
    f.dispose()
  })

  it('keeps completions unread in a background browser tab until the window is focused', () => {
    const f = completionFixture()
    f.focus.mockReturnValue(false)
    f.visibility.mockReturnValue('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    f.update({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 } })
    expect(f.source.getSnapshot()).toEqual(new Set(['session']))
    f.visibility.mockReturnValue('visible')
    document.dispatchEvent(new Event('visibilitychange'))
    expect(f.source.getSnapshot()).toEqual(new Set(['session']))
    f.focus.mockReturnValue(true)
    window.dispatchEvent(new Event('focus'))
    expect(f.source.getSnapshot().size).toBe(0)
    f.dispose()
  })

  it('counts a completion while a visible DSH window is unfocused', () => {
    const f = completionFixture()
    f.focus.mockReturnValue(false)
    window.dispatchEvent(new Event('blur'))
    f.update({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 } })
    expect(f.source.getSnapshot()).toEqual(new Set(['session']))
    f.dispose()
  })

  it('clears the marker when the user returns from a conversation subtab to its reply tab', async () => {
    document.body.innerHTML = `
      <div data-slot="main">
        <div data-conversation-tabs role="tablist">
          <button role="tab" aria-selected="false">Chat</button>
          <button role="tab" aria-selected="true">Trajectory</button>
        </div>
      </div>`
    const f = completionFixture()
    f.update({ running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 } })
    expect(f.source.getSnapshot()).toEqual(new Set(['session']))
    const replyTab = document.querySelector('[role="tab"]')
    replyTab?.setAttribute('aria-selected', 'true')
    await Promise.resolve()
    expect(f.source.getSnapshot().size).toBe(0)
    f.dispose()
  })
})

it('updates the registered board and notifies when the selected conversation finishes in another panel', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(document, 'hasFocus').mockReturnValue(true)
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
  const notify = vi.fn()
  vi.stubGlobal('Notification', class {
    static permission = 'granted'
    constructor(title: string, options: NotificationOptions) { notify(title, options.body) }
  })
  const row = { id: 'session', title: 'A session', running: true, retainedBy: { mainView: 1 } }
  const list = observable<SessionListLike>({ byId: { session: row }, phase: 'ready' })
  const panelInfo = observable<{ activePanelId: string | null }>({ activePanelId: null })
  let Overlay: ComponentType<{ useSessionStatus: UseSessionStatus }> | undefined
  const disposers: Array<() => void> = []
  const ctx: ClientContext = {
    slots: {
      inject: (_slot, register) => register(),
      register(options, component) {
        if (options.name === 'shell.overlay') Overlay = component as typeof Overlay
        return () => {}
      },
    },
    sessions: { list },
    locale: { getSnapshot: () => ({ active: 'en' }), subscribe: () => () => {}, register: () => () => {} },
    effect(callback) {
      const dispose = callback()
      if (typeof dispose === 'function') disposers.push(() => { dispose() })
    },
    get: name => name === 'layout' ? { panelInfo } : undefined,
    inject(keys, callback) { if (keys.includes('layout')) callback(ctx) },
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const buttonLabel = () => container.querySelector('.status-board__fab')?.getAttribute('aria-label')
  try {
    apply(ctx)
    if (Overlay === undefined) throw new Error('Missing board overlay')
    const hostStatus = statuses(['session', { completionUnread: false }])
    const overlay = createElement(Overlay, { useSessionStatus: select => select(hostStatus) })
    act(() => { root.render(overlay) })
    act(() => {
      panelInfo.publish({ activePanelId: 'dsh-quick-chat' })
      list.publish({ phase: 'ready', byId: { session: {
        ...row, running: false, projectionValues: { [STATUS_BOARD_TURN_COMPLETION]: 12 },
      } } })
    })
    expect(buttonLabel()).toContain('Completed unread 1')
    expect(notify).toHaveBeenCalledExactlyOnceWith('Completed unread', 'A session')
    act(() => { panelInfo.publish({ activePanelId: null }) })
    expect(buttonLabel()).not.toContain('Completed unread')
    expect(notify).toHaveBeenCalledOnce()
  } finally {
    act(() => root.unmount())
    for (const dispose of disposers.reverse()) dispose()
  }
})
