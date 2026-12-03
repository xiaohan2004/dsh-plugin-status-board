/**
 * "Completed but not yet looked at" — the platform's own reminder state.
 *
 * The Harness does not put read state on a session. What it does expose is a
 * client-side status map, published to every slot as `useSessionStatus`. The
 * shell also retains its current conversation when the user switches views or
 * moves the window to the background. Remember successful completions in
 * that session until the reply view is visible again or the session reruns.
 *
 * @module dsh-plugin-status-board/client/completion-unread
 */

import { createContext, useContext, useMemo, useSyncExternalStore } from 'react'
import { createNoticeTracker, isDshInBackground } from './notifications.ts'
import type { BoardStore } from './store.ts'

/** One session's status as the platform publishes it (only the field we read). */
export interface SessionStatusLike {
  readonly completionUnread?: boolean | undefined
}

/** The whole status map: session id → status. */
export type SessionStatusMap = ReadonlyMap<string, SessionStatusLike>

/**
 * The `useSessionStatus` slot hook, mirrored structurally.
 *
 * A selector hook over the status map. Mirrored rather than imported because the
 * Harness ships as a running application, not as a package this plugin can depend
 * on; a structural mirror keeps the plugin buildable on its own.
 */
export type UseSessionStatus = (selector: (map: SessionStatusMap) => SessionStatusMap) => SessionStatusMap

/** What every consumer sees when the composition does not provide the hook. */
const EMPTY: SessionStatusMap = new Map()
const EMPTY_IDS: ReadonlySet<string> = new Set()
const MAIN_SLOT = '[data-slot="main"]'
const CONVERSATION_TABLIST = '[data-conversation-tabs]'
const MAIN_REPLY_TAB = `${MAIN_SLOT} ${CONVERSATION_TABLIST} [role="tab"]`

export interface VisiblePanelSource {
  getSnapshot(): { readonly activePanelId: string | null }
  subscribe(listener: () => void): () => void
}

export interface HiddenCompletionSource {
  getSnapshot(): ReadonlySet<string>
  subscribe(listener: () => void): () => void
}

function affectsConversationTabs(record: MutationRecord): boolean {
  if (!(record.target instanceof Element) || record.target.closest(MAIN_SLOT) === null) return false
  if (record.type === 'attributes') {
    return record.target.closest(CONVERSATION_TABLIST) !== null
  }
  return [...record.addedNodes, ...record.removedNodes].some(node =>
    node instanceof Element && (node.matches(CONVERSATION_TABLIST) || node.querySelector(CONVERSATION_TABLIST) !== null),
  )
}

/** Track successful completions in the retained conversation while its reply view is hidden. */
export function createHiddenCompletionSource(store: BoardStore) {
  const listeners = new Set<() => void>()
  const track = createNoticeTracker()
  // The value stays true until the running flag settles after the committed end event.
  const unreadBySession = new Map<string, boolean>()
  let panel: VisiblePanelSource | undefined
  let unread = EMPTY_IDS

  function isReplyViewHidden(): boolean {
    if (isDshInBackground() || typeof panel?.getSnapshot().activePanelId === 'string') return true
    // DSH pins the reply tab first. The header omits tab navigation when the
    // reply is the only view, so a missing tab is treated as visible here.
    const replyTab = typeof document === 'undefined' ? null : document.querySelector(MAIN_REPLY_TAB)
    return replyTab?.getAttribute('aria-selected') === 'false'
  }

  function publish(next: ReadonlySet<string>) {
    if (unread.size === next.size && [...next].every(id => unread.has(id))) return
    unread = next
    for (const listener of listeners) listener()
  }

  function observe() {
    const { status, sessions } = store.getSnapshot()
    if (status !== 'ready') return
    const hidden = isReplyViewHidden()
    for (const session of sessions) {
      const waitingForIdle = unreadBySession.get(session.id)
      if (waitingForIdle === undefined) continue
      if ((!hidden && session.retainedByMainView) || (session.running && !waitingForIdle)) {
        unreadBySession.delete(session.id)
      } else if (waitingForIdle && !session.running) {
        unreadBySession.set(session.id, false)
      }
    }
    const notices = track(sessions)
    if (hidden) {
      for (const { kind, session } of notices) {
        if (kind === 'completed' && session.retainedByMainView) {
          unreadBySession.set(session.id, session.running)
        }
      }
    }
    publish(new Set(unreadBySession.keys()))
  }

  const source: HiddenCompletionSource = {
    getSnapshot: () => unread,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
  }

  return {
    source,
    isReplyViewHidden,
    start(): () => void {
      const doc = typeof document === 'undefined' ? undefined : document
      const win = doc?.defaultView
      const offStore = store.subscribe(observe)
      doc?.addEventListener('visibilitychange', observe)
      win?.addEventListener('blur', observe)
      win?.addEventListener('focus', observe)
      const tabObserver = typeof MutationObserver !== 'undefined' && doc?.body
        ? new MutationObserver(records => {
          if (records.some(affectsConversationTabs)) observe()
        })
        : undefined
      if (tabObserver !== undefined && doc?.body) {
        tabObserver.observe(doc.body, { childList: true, subtree: true, attributeFilter: ['aria-selected'] })
      }
      observe()
      return () => {
        offStore()
        tabObserver?.disconnect()
        doc?.removeEventListener('visibilitychange', observe)
        win?.removeEventListener('blur', observe)
        win?.removeEventListener('focus', observe)
        unreadBySession.clear()
        publish(EMPTY_IDS)
      }
    },
    connectPanel(current: VisiblePanelSource): () => void {
      panel = current
      const offPanel = current.subscribe(observe)
      observe()
      return () => {
        offPanel()
        if (panel === current) panel = undefined
      }
    },
  }
}

/** Stand-in used when the hook is absent, so the call site stays unconditional. */
const useNoStatus: UseSessionStatus = () => EMPTY
const noHiddenCompletion: HiddenCompletionSource = {
  getSnapshot: () => EMPTY_IDS,
  subscribe: () => () => {},
}

/**
 * Read the platform status map, tolerating its absence.
 *
 * The hook is optional — a test renderer, an older shell, or a different slot may
 * not provide it — but it cannot be called conditionally without breaking the
 * Rules of Hooks. Calling a constant-returning stand-in keeps the call count at
 * exactly one in every render.
 *
 * @param useSessionStatus - the hook handed down by the slot, when present.
 * @param hiddenCompletion - completions observed while the reply view was hidden.
 */
export function useSessionStatusMap(
  useSessionStatus?: UseSessionStatus | undefined,
  hiddenCompletion: HiddenCompletionSource = noHiddenCompletion,
): SessionStatusMap {
  const hook = useSessionStatus ?? useNoStatus
  const statuses = hook(map => map)
  const hidden = useSyncExternalStore(hiddenCompletion.subscribe, hiddenCompletion.getSnapshot, hiddenCompletion.getSnapshot)
  return useMemo(() => {
    if (hidden.size === 0) return statuses
    const merged = new Map(statuses)
    for (const id of hidden) merged.set(id, { ...statuses.get(id), completionUnread: true })
    return merged
  }, [hidden, statuses])
}

/**
 * The map, made available to rows without threading a prop through every layer.
 *
 * The tree and the panel are separate React roots, so each provides its own
 * value; rows read it here rather than taking another parameter.
 */
export const UnreadStatusContext = createContext<SessionStatusMap>(EMPTY)

/** Read the status map published by the nearest provider. */
export function useUnreadStatuses(): SessionStatusMap {
  return useContext(UnreadStatusContext)
}

/** Whether one session is finished-but-unopened. */
export function isCompletionUnread(statuses: SessionStatusMap, sessionId: string): boolean {
  return statuses.get(sessionId)?.completionUnread === true
}

/**
 * How many of `entries` are finished-but-unopened.
 *
 * Counted from the rows actually on screen rather than from the map: the map also
 * contains sessions this board does not show (filtered out, collapsed away, or
 * belonging to another workspace), and a header that counts rows it does not list
 * is a small lie that users notice.
 */
export function countCompletionUnread(
  statuses: SessionStatusMap,
  entries: readonly { readonly id: string }[],
): number {
  let count = 0
  for (const entry of entries) {
    if (isCompletionUnread(statuses, entry.id)) count += 1
  }
  return count
}
