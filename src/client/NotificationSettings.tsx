import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createTranslate } from '../shared/i18n.ts'
import { isCompletionUnread, useSessionStatusMap, type UseSessionStatus } from './completion-unread.ts'
import {
  showNotification, supportsAppBadge, writeAppBadge, type NoticeKind, type NotificationPreferences,
} from './notifications.ts'
import type { BoardStore } from './store.ts'

interface Props {
  readonly preferences: NotificationPreferences
  readonly store: BoardStore
}

const KINDS: readonly NoticeKind[] = ['decision', 'completed']

/** Device-local settings, shown in the bundle's settings page. */
export function NotificationSettings({ preferences, store }: Props) {
  const settings = useSyncExternalStore(preferences.subscribe, preferences.getSnapshot, preferences.getSnapshot)
  const { locale } = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
  const t = createTranslate(locale)
  const [result, setResult] = useState<'sent' | 'denied' | 'unavailable' | undefined>()
  const [testing, setTesting] = useState(false)
  const supported = typeof Notification !== 'undefined'

  async function test(kind: NoticeKind): Promise<void> {
    if (typeof Notification === 'undefined') return
    setTesting(true)
    setResult(undefined)
    try {
      const permission = Notification.permission === 'default'
        ? await Notification.requestPermission()
        : Notification.permission
      if (permission !== 'granted') {
        setResult('denied')
        return
      }
      const sound = kind === 'decision' ? settings.decisionSound : settings.completedSound
      setResult(showNotification(t(`notification.${kind}`), {
        body: t('notification.testBody'),
        silent: !sound,
      }) ? 'sent' : 'unavailable')
    } catch {
      setResult('unavailable')
    } finally {
      setTesting(false)
    }
  }

  return (
    <fieldset>
      <legend>{t('notification.settings')}</legend>
      <p>{t('notification.help')}</p>
      {KINDS.map(kind => {
        const sound = kind === 'decision' ? 'decisionSound' : 'completedSound'
        return (
          <div key={kind}>
            <label>
              <input type="checkbox" checked={settings[kind]} onChange={e => preferences.set(kind, e.currentTarget.checked)} />
              {t(`notification.${kind}`)}
            </label>{' '}
            <label>
              <input
                type="checkbox"
                checked={settings[sound]}
                disabled={!settings[kind]}
                onChange={e => preferences.set(sound, e.currentTarget.checked)}
              />
              {t('notification.sound', { kind: t(`notification.${kind}`) })}
            </label>{' '}
            <button type="button" disabled={!supported || testing} onClick={() => { void test(kind) }}>
              {t('notification.test', { kind: t(`notification.${kind}`) })}
            </button>
          </div>
        )
      })}
      <label>
        <input
          type="checkbox"
          checked={settings.badge}
          disabled={!supportsAppBadge()}
          onChange={e => preferences.set('badge', e.currentTarget.checked)}
        />
        {t('notification.badge')}
      </label>
      {!supportsAppBadge() && <p>{t('notification.badgeUnavailable')}</p>}
      <p role="status">
        {!supported ? t('notification.unavailable') : result === undefined ? '' : t(`notification.${result}`)}
      </p>
    </fieldset>
  )
}

/** Keep the installed web app icon in sync on platforms with an app badge API. */
export function NotificationBadge({ preferences, store, useSessionStatus }: Props & {
  readonly useSessionStatus?: UseSessionStatus | undefined
}) {
  const settings = useSyncExternalStore(preferences.subscribe, preferences.getSnapshot, preferences.getSnapshot)
  const { sessions } = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
  const statuses = useSessionStatusMap(useSessionStatus)
  const count = sessions.filter(session => session.awaitingDecision || isCompletionUnread(statuses, session.id)).length
  const ownsBadge = useRef(false)
  useEffect(() => {
    if (!supportsAppBadge()) return
    if (settings.badge && count > 0) {
      writeAppBadge(count)
      ownsBadge.current = true
    } else if (ownsBadge.current) {
      writeAppBadge(0)
      ownsBadge.current = false
    }
  }, [settings.badge, count])
  useEffect(() => () => {
    if (ownsBadge.current) writeAppBadge(0)
  }, [])
  return null
}
