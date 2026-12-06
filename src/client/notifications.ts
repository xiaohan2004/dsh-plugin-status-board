import { createTranslate } from '../shared/i18n.ts'
import { STATUS_BOARD_FOCUS_PATH } from '../shared/route.ts'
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
const WINDOWS_TOAST_TAG_LIMIT = 64
const UNKEYED_DECISION_REPLAY_MS = 2_000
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
  readonly decisionKeys: Set<string>
  readonly decisionClearedAt: number | undefined
  readonly hasCompletionBaseline: boolean
  readonly completionSeq: number | undefined
}

/** One notice per new decision episode or committed successful turn. */
export function createNoticeTracker(now = Date.now) {
  const seen = new Map<string, SeenSession>()
  let initialized = false
  return (sessions: readonly SessionSignal[] | undefined): readonly Notice[] => {
    // Loading and temporary row omissions do not settle an interaction or
    // invalidate previously seen turn sequences.
    if (sessions === undefined) return []
    const notices: Notice[] = []
    const observedAt = now()
    for (const session of sessions) {
      const last = seen.get(session.id)
      const keys = session.decisionKeys ?? []
      const decisionKeys = last?.decisionKeys ?? new Set<string>()
      const sequence = session.completedTurn
      const newCompletion = typeof sequence === 'number' && sequence > (last?.completionSeq ?? -1)
      const newDecision = session.awaitingDecision && last?.awaitingDecision !== true && (
        keys.length > 0
          ? keys.some(key => !decisionKeys.has(key))
          // Some older sources only publish a boolean. Absorb a brief
          // clear/reappear while the independent sources settle.
          : last?.decisionClearedAt === undefined ||
            observedAt - last.decisionClearedAt >= UNKEYED_DECISION_REPLAY_MS
      )
      if (initialized) {
        if (newDecision) {
          notices.push({ kind: 'decision', session })
        } else if (!session.awaitingDecision && last?.hasCompletionBaseline && newCompletion) {
          notices.push({ kind: 'completed', session })
        }
      }
      for (const key of keys) decisionKeys.add(key)
      seen.set(session.id, {
        awaitingDecision: session.awaitingDecision,
        decisionKeys,
        decisionClearedAt: !session.awaitingDecision && last?.awaitingDecision === true
          ? observedAt
          : last?.decisionClearedAt,
        // A published null is a known empty baseline. DSH can publish the
        // first successful end without a separate running snapshot.
        hasCompletionBaseline: last?.hasCompletionBaseline === true || session.running ||
          session.completedTurn !== undefined,
        // A stale row or a cleared projection must not replay an older completion.
        completionSeq: newCompletion ? sequence : last?.completionSeq,
      })
    }
    initialized = true
    return notices
  }
}

export function isDshInBackground(): boolean {
  return typeof document !== 'undefined' && (document.visibilityState === 'hidden' || !document.hasFocus())
}

/** Whether this page runs inside the DSH Desktop shell (`dsh-app://app`). */
export function isDesktopApp(
  location: Pick<Location, 'protocol'> | undefined = typeof window === 'undefined' ? undefined : window.location,
): boolean {
  return location?.protocol === 'dsh-app:'
}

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
export function requestDesktopFocus(
  fetchImpl: typeof fetch | undefined = typeof globalThis === 'undefined' ? undefined : globalThis.fetch,
  location: Pick<Location, 'protocol'> | undefined = typeof window === 'undefined' ? undefined : window.location,
): void {
  if (!isDesktopApp(location) || typeof fetchImpl !== 'function') return
  try {
    const pending = fetchImpl(STATUS_BOARD_FOCUS_PATH, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'same-origin',
    })
    void pending?.catch?.(() => {})
  } catch {
    // A host without the route, or a page shutting down: the session still opens.
  }
}

export function getNotificationPermission(): NotificationPermission | 'unavailable' {
  return typeof Notification === 'undefined' ? 'unavailable' : Notification.permission
}

export function canShowNotification(): boolean {
  return getNotificationPermission() === 'granted'
}

export function showNotification(title: string, options: NotificationOptions, open?: () => void): Notification | undefined {
  if (!canShowNotification()) return undefined
  try {
    const notice = new Notification(title, options)
    if (open !== undefined) {
      notice.onclick = () => {
        try {
          open()
        } finally {
          try {
            window.focus()
          } finally {
            notice.close()
          }
        }
      }
    }
    return notice
  } catch {
    return undefined
  }
}

function notificationTag(sessionId: string): string | undefined {
  const origin = (typeof window === 'undefined' ? undefined : window.location?.origin) ?? ''
  // Chromium passes n#<origin>#<tag> to Windows.
  const budget = WINDOWS_TOAST_TAG_LIMIT - origin.length - 'n##'.length
  const tag = `dsh-status-board:${sessionId}`
  if (tag.length <= budget) return tag

  // Include the full ID in the hash so long IDs sharing a prefix stay distinct.
  let hash = 0xcbf29ce484222325n
  for (let i = 0; i < tag.length; i++) {
    hash = BigInt.asUintN(64, (hash ^ BigInt(tag.charCodeAt(i))) * 0x100000001b3n)
  }
  const suffix = `~${hash.toString(36).padStart(13, '0')}`
  if (suffix.length > budget) return undefined
  const prefix = tag.slice(0, budget - suffix.length).replace(/[\uD800-\uDBFF]$/u, '')
  return prefix + suffix
}

export function watchSessionNotifications(
  store: BoardStore,
  preferences: NotificationPreferences,
  openSession: (id: string) => void,
  isReplyViewHidden = isDshInBackground,
  raiseWindow: () => void = requestDesktopFocus,
): () => void {
  const track = createNoticeTracker()
  const desktop = isDesktopApp()
  const desktopNotices = new Map<string, Notification>()
  let active = true
  const observe = () => {
    const { status, sessions, locale } = store.getSnapshot()
    const notices = track(status === 'ready' ? sessions : undefined)
    if (notices.length === 0) return
    const replyViewHidden = isReplyViewHidden()
    const enabled = preferences.getSnapshot()
    const t = createTranslate(locale)
    for (const { kind, session } of notices) {
      if (!enabled[kind]) continue
      // Older session lists omit retention. In that case a visible reply
      // could belong to this session, so keep foreground notifications quiet.
      if (!replyViewHidden && session.retainedByMainView !== false) continue
      const sound = kind === 'decision' ? enabled.decisionSound : enabled.completedSound
      // Chromium gives untagged banners distinct IDs. Reusing a tag can let
      // the previous banner's close event remove the new click listener.
      const tag = desktop ? undefined : notificationTag(session.id)
      const notice = showNotification(t(`notification.${kind}`), {
        body: session.title,
        ...(tag === undefined ? {} : { tag }),
        silent: !sound,
      }, () => {
        if (!active) return
        openSession(session.id)
        raiseWindow()
      })
      if (desktop && notice !== undefined) {
        notice.onshow = () => {
          if (!active) {
            notice.close()
            return
          }
          const previous = desktopNotices.get(session.id)
          desktopNotices.set(session.id, notice)
          previous?.close()
        }
        notice.onclose = () => {
          if (desktopNotices.get(session.id) === notice) desktopNotices.delete(session.id)
        }
      }
    }
  }
  const unsubscribe = store.subscribe(observe)
  observe()
  return () => {
    active = false
    unsubscribe()
    for (const notice of desktopNotices.values()) notice.close()
    desktopNotices.clear()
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
