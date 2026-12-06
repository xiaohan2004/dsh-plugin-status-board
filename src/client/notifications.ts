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
  returnOnActivate: boolean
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
  returnOnActivate: true,
}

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
export const NOTICE_ACTIVATION_WINDOW_MS = 30_000

/**
 * How long an activation waits before it claims a notice.
 *
 * Coming back on purpose — Alt+Tab, the taskbar, the tray, or a click into the
 * window — lands input in the page within milliseconds of the activation. A
 * notification click does not, because that click was spent on the toast. The
 * gap separates the two without a delay anyone would notice.
 */
export const NOTICE_ACTIVATION_INPUT_GRACE_MS = 350

/** Upper bound on retained notification objects; tags make this per session. */
const LIVE_NOTICE_LIMIT = 32

/** Where the last delivered notification click is remembered, for support. */
const ACTIVITY_KEY = 'dsh-plugin-status-board.notice-activity.v1'

/** What the page observed the last time a notification was clicked. */
export interface NoticeActivity {
  /** Epoch milliseconds of the click. */
  readonly at: number
  /** Whether the click led to a session switch. */
  readonly ok: boolean
  /** Why the switch did not happen, when it did not. */
  readonly error?: string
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
export function recordNoticeActivity(failure?: unknown, at = Date.now()): void {
  try {
    const value: NoticeActivity = {
      at,
      ok: failure === undefined,
      ...(failure === undefined ? {} : { error: failure instanceof Error ? failure.message : String(failure) }),
    }
    globalThis.localStorage?.setItem(ACTIVITY_KEY, JSON.stringify(value))
  } catch {
    // Restricted storage or a disposed page: the click still runs.
  }
}

/** Read the last recorded click, or `undefined` when none was ever observed. */
export function readNoticeActivity(): NoticeActivity | undefined {
  try {
    const raw = globalThis.localStorage?.getItem(ACTIVITY_KEY)
    if (typeof raw !== 'string') return undefined
    const parsed = JSON.parse(raw) as Partial<NoticeActivity> | null
    if (parsed === null || typeof parsed.at !== 'number') return undefined
    return {
      at: parsed.at,
      ok: parsed.ok === true,
      ...(typeof parsed.error === 'string' ? { error: parsed.error } : {}),
    }
  } catch {
    return undefined
  }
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
        returnOnActivate: saved.returnOnActivate !== false,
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

/**
 * Report a failed notification action.
 *
 * These run inside a `click` handler the platform dispatches, so an exception
 * would otherwise vanish: the user sees the window come forward and the session
 * stay put, and nothing explains it. The prefix matches the locale loader's so
 * both are greppable in the console.
 */
function reportNoticeFailure(action: string, error: unknown): void {
  console.warn(`[dsh-plugin-status-board] notification ${action} failed:`, error)
}

/** Shown notification objects, so their `click` handler outlives this call. */
const liveNotices = new Map<string, Notification>()
let untaggedNotices = 0

/**
 * Retain one shown notification.
 *
 * A `Notification` left without a reference can be collected while its toast is
 * still on screen, and the `click` listener goes with it — the exact shape of a
 * "clicking does nothing" report. Entries are bounded because a platform may
 * keep a dismissed toast in its center without ever firing `close`.
 *
 * @returns a disposer that forgets this notification.
 */
function retainNotice(key: string, notice: Notification): () => void {
  liveNotices.set(key, notice)
  const forget = (): void => {
    if (liveNotices.get(key) === notice) liveNotices.delete(key)
  }
  if (liveNotices.size > LIVE_NOTICE_LIMIT) {
    const oldest = liveNotices.keys().next()
    if (oldest.done !== true) liveNotices.delete(oldest.value)
  }
  return forget
}

export function showNotification(title: string, options: NotificationOptions, open?: () => void): boolean {
  if (!canShowNotification()) return false
  try {
    const notice = new Notification(title, options)
    untaggedNotices += 1
    const key = typeof options.tag === 'string' && options.tag.length > 0 ? options.tag : `#${untaggedNotices}`
    const forget = retainNotice(key, notice)
    notice.onclose = forget
    if (open !== undefined) {
      notice.onclick = () => {
        // The action runs first: a failing `focus` or `close` must not be able
        // to swallow the click the user meant.
        let failure: unknown
        try {
          open()
        } catch (error) {
          failure = error
        }
        // Recorded before anything cosmetic: this is the fact the settings page
        // reports, and only the click can produce it.
        recordNoticeActivity(failure)
        try {
          window.focus()
        } catch {
          // A hidden Desktop window cannot focus itself; the Host raises it.
        }
        try {
          notice.close()
        } catch {
          // Already dismissed by the platform.
        }
        forget()
        if (failure !== undefined) reportNoticeFailure('click', failure)
      }
    }
    return true
  } catch {
    return false
  }
}

function notificationTag(sessionId: string): string | undefined {
  const location = typeof window === 'undefined' ? undefined : window.location
  const origin = location?.protocol === 'dsh-app:' ? `dsh-app://${location.host}` : location?.origin ?? ''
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

/**
 * One shown notice that may still claim the next window activation.
 *
 * Only the Desktop shell records this: a browser tab already receives the
 * notification click, so there is nothing to compensate for there, and the
 * fallback is a guess that only earns its risk where the click is provably lost.
 */
interface PendingNotice {
  readonly sessionId: string
  readonly shownAt: number
}

export function watchSessionNotifications(
  store: BoardStore,
  preferences: NotificationPreferences,
  openSession: (id: string) => void,
  isReplyViewHidden = isDshInBackground,
  raiseWindow: () => void = requestDesktopFocus,
  desktop: boolean = isDesktopApp(),
): () => void {
  const track = createNoticeTracker()
  let active = true
  let pending: PendingNotice | undefined

  /**
   * Open a session without letting a throw escape the platform's event
   * dispatch. DSH throws `sessions.retain: unknown session` for a session that
   * disappeared between the toast and the click; that must stay visible in the
   * console instead of reading as "the click did nothing".
   */
  const openQuietly = (sessionId: string): void => {
    try {
      openSession(sessionId)
    } catch (error) {
      reportNoticeFailure('session open', error)
    }
  }

  const raiseQuietly = (): void => {
    try {
      raiseWindow()
    } catch (error) {
      reportNoticeFailure('window raise', error)
    }
  }

  // Both a banner click and a click on the Windows notification center activate
  // the app window; only the banner one also reaches the page. An activation
  // that follows a fresh notice is therefore treated as that click — but only
  // once the page has stayed quiet long enough to rule out a return on purpose.
  let claiming: ReturnType<typeof setTimeout> | undefined

  const releaseClaim = (): void => {
    if (claiming !== undefined) {
      clearTimeout(claiming)
      claiming = undefined
    }
  }

  /**
   * Any input in the page means the user is here and working, so the notice
   * loses its claim — otherwise coming back to continue in another session and
   * leaving again would switch the conversation on the next activation.
   */
  const onInput = (): void => {
    releaseClaim()
    pending = undefined
  }

  const activate = (): void => {
    if (!active) return
    const notice = pending
    if (notice === undefined) return
    if (claiming !== undefined) return
    if (!preferences.getSnapshot().returnOnActivate) {
      pending = undefined
      return
    }
    if (Date.now() - notice.shownAt > NOTICE_ACTIVATION_WINDOW_MS) {
      pending = undefined
      return
    }
    claiming = setTimeout(() => {
      claiming = undefined
      if (!active || pending !== notice) return
      pending = undefined
      openQuietly(notice.sessionId)
    }, NOTICE_ACTIVATION_INPUT_GRACE_MS)
  }
  const onVisibilityChange = (): void => {
    if (typeof document === 'undefined' || document.visibilityState !== 'visible') return
    activate()
  }
  const listening = desktop && typeof window !== 'undefined' && typeof document !== 'undefined'
  if (listening) {
    window.addEventListener('focus', activate)
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pointerdown', onInput)
    window.addEventListener('keydown', onInput)
    window.addEventListener('keyup', onInput)
    window.addEventListener('wheel', onInput)
  }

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
      const tag = notificationTag(session.id)
      const shown = showNotification(t(`notification.${kind}`), {
        body: session.title,
        ...(tag === undefined ? {} : { tag }),
        silent: !sound,
      }, () => {
        // A page reload between showing and clicking leaves a handler that can
        // only pretend to work; say so instead of switching nothing quietly.
        if (!active) throw new Error('the page reloaded while this notification was on screen')
        // The click itself proves delivery, so the activation fallback must not
        // fire a second time when the click also brings the window forward.
        pending = undefined
        try {
          // Recorded and reported by showNotification: a throw here is the only
          // way the settings page learns that the click did not switch.
          openSession(session.id)
        } finally {
          // Raising afterwards is cosmetic, and must still happen when the
          // switch failed.
          raiseQuietly()
        }
      })
      if (shown && desktop) pending = { sessionId: session.id, shownAt: Date.now() }
    }
  }
  const unsubscribe = store.subscribe(observe)
  observe()
  return () => {
    active = false
    pending = undefined
    releaseClaim()
    unsubscribe()
    if (listening) {
      window.removeEventListener('focus', activate)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pointerdown', onInput)
      window.removeEventListener('keydown', onInput)
      window.removeEventListener('keyup', onInput)
      window.removeEventListener('wheel', onInput)
    }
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
