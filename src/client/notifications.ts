import { createTranslate } from '../shared/i18n.ts'
import type { SessionSignal } from '../shared/types.ts'
import type { BoardStore, CollapseStorage } from './store.ts'

export type NoticeKind = 'decision' | 'completed'

type NoticePreferences = Readonly<{
  decision: boolean
  completed: boolean
  decisionSound: boolean
  completedSound: boolean
  badge: boolean
}>

const PREFERENCE_KEY = 'dsh-plugin-status-board.notifications.v1'
const DEFAULTS: NoticePreferences = {
  decision: true,
  completed: true,
  decisionSound: true,
  completedSound: true,
  badge: true,
}

export function createNotificationPreferences(storage?: CollapseStorage) {
  const listeners = new Set<() => void>()
  let value = DEFAULTS
  try {
    const saved = JSON.parse(storage?.getItem(PREFERENCE_KEY) ?? 'null') as Partial<NoticePreferences> | null
    if (saved !== null) {
      value = {
        decision: saved.decision !== false,
        completed: saved.completed !== false,
        decisionSound: saved.decisionSound !== false,
        completedSound: saved.completedSound !== false,
        badge: saved.badge !== false,
      }
    }
  } catch {
    // A restricted browser can still use these preferences for this page.
  }
  return {
    getSnapshot: () => value,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    set(key: keyof NoticePreferences, enabled: boolean) {
      if (value[key] === enabled) return
      value = { ...value, [key]: enabled }
      try {
        storage?.setItem(PREFERENCE_KEY, JSON.stringify(value))
      } catch {
        // Keep the in-memory choice if the device cannot persist it.
      }
      for (const listener of listeners) listener()
    },
  }
}

export type NotificationPreferences = ReturnType<typeof createNotificationPreferences>

interface Notice {
  readonly kind: NoticeKind
  readonly session: SessionSignal
}

interface SeenSession {
  readonly awaitingDecision: boolean
  readonly hasCompletionBaseline: boolean
  readonly completionSeq: number | undefined
}

/** One notice per new decision episode or committed successful turn. */
export function createNoticeTracker() {
  let previous: ReadonlyMap<string, SeenSession> | undefined
  return (sessions: readonly SessionSignal[] | undefined): readonly Notice[] => {
    if (sessions === undefined) {
      previous = undefined
      return []
    }
    const next = new Map<string, SeenSession>()
    const notices: Notice[] = []
    for (const session of sessions) {
      const last = previous?.get(session.id)
      const sequence = session.completedTurn
      const newCompletion = typeof sequence === 'number' && sequence > (last?.completionSeq ?? -1)
      if (previous !== undefined) {
        if (session.awaitingDecision && last?.awaitingDecision !== true) {
          notices.push({ kind: 'decision', session })
        } else if (!session.awaitingDecision && last?.hasCompletionBaseline && newCompletion) {
          notices.push({ kind: 'completed', session })
        }
      }
      next.set(session.id, {
        awaitingDecision: session.awaitingDecision,
        // A published null is a known empty baseline. DSH can publish the
        // first successful end without a separate running snapshot.
        hasCompletionBaseline: last?.hasCompletionBaseline === true || session.running ||
          session.completedTurn !== undefined,
        // A stale row or a cleared projection must not replay an older completion.
        completionSeq: newCompletion ? sequence : last?.completionSeq,
      })
    }
    previous = next
    return notices
  }
}

export function isDshInBackground(): boolean {
  return typeof document !== 'undefined' && (document.visibilityState === 'hidden' || !document.hasFocus())
}

export function getNotificationPermission(): NotificationPermission | 'unavailable' {
  return typeof Notification === 'undefined' ? 'unavailable' : Notification.permission
}

export function canShowNotification(): boolean {
  return getNotificationPermission() === 'granted'
}

export function showNotification(title: string, options: NotificationOptions, open?: () => void): boolean {
  if (!canShowNotification()) return false
  try {
    const notice = new Notification(title, options)
    if (open !== undefined) {
      notice.onclick = () => {
        notice.close()
        window.focus()
        open()
      }
    }
    return true
  } catch {
    return false
  }
}

export function watchBackgroundNotifications(
  store: BoardStore,
  preferences: NotificationPreferences,
  openSession: (id: string) => void,
): () => void {
  const track = createNoticeTracker()
  let active = true
  const observe = () => {
    const { status, sessions, locale } = store.getSnapshot()
    const notices = track(status === 'ready' ? sessions : undefined)
    if (notices.length === 0 || !isDshInBackground()) return
    const enabled = preferences.getSnapshot()
    const t = createTranslate(locale)
    for (const { kind, session } of notices) {
      if (!enabled[kind]) continue
      const sound = kind === 'decision' ? enabled.decisionSound : enabled.completedSound
      showNotification(t(`notification.${kind}`), {
        body: session.title,
        tag: `dsh-status-board:${session.id}`,
        silent: !sound,
      }, () => {
        if (active) openSession(session.id)
      })
    }
  }
  const unsubscribe = store.subscribe(observe)
  observe()
  return () => {
    active = false
    unsubscribe()
  }
}

export function supportsAppBadge(): boolean {
  return typeof navigator !== 'undefined' && typeof window !== 'undefined' &&
    typeof navigator.setAppBadge === 'function' && typeof navigator.clearAppBadge === 'function' &&
    window.location.protocol !== 'dsh-app:' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone), (display-mode: window-controls-overlay)').matches
}

/** A web app badge is only available on supported, installed app surfaces. */
export function writeAppBadge(count: number): void {
  if (!supportsAppBadge()) return
  try {
    const result = count === 0 ? navigator.clearAppBadge() : navigator.setAppBadge(count)
    void result.catch(() => {})
  } catch {
    // A browser may expose the API without allowing this page to use it.
  }
}
