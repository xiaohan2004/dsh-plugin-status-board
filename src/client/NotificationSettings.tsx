import { useEffect, useId, useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode } from 'react'
import { createTranslate } from '../shared/i18n.ts'
import { isCompletionUnread, useSessionStatusMap, type HiddenCompletionSource, type UseSessionStatus } from './completion-unread.ts'
import {
  getNotificationPermission, isDesktopApp, readNoticeActivity, requestDesktopFocus, showNotification, supportsAppBadge,
  writeAppBadge, type NoticeActivity, type NoticeKind, type NotificationPreferences,
} from './notifications.ts'
import type { BoardStore } from './store.ts'

interface Props {
  readonly preferences: NotificationPreferences
  readonly store: BoardStore
}

interface SwitchProps {
  readonly label: string
  readonly checked: boolean
  readonly disabled?: boolean
  readonly onChange: (checked: boolean) => void
}

interface ButtonProps {
  readonly children: ReactNode
  readonly 'aria-label': string
  readonly size: 'sm'
  readonly variant: 'ghost'
  readonly disabled?: boolean
  readonly onClick: () => void
}

/** The two controls supplied by DSH's browser module loader. */
export interface NotificationControls {
  readonly Switch?: ComponentType<SwitchProps>
  readonly Button?: ComponentType<ButtonProps>
}

const KINDS: readonly NoticeKind[] = ['decision', 'completed']

const SETTINGS_CSS = String.raw`
.status-board-notifications {
  box-sizing: border-box;
  width: 100%;
  max-width: 720px;
  min-width: 0;
  color: var(--dsw-alias-label-primary);
}
.status-board-notifications__header { margin-bottom: 16px; }
.status-board-notifications__title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
}
.status-board-notifications__hint {
  margin: 4px 0 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}
.status-board-notifications__section {
  padding: 14px 0;
  border-top: 1px solid var(--dsw-alias-border-l2);
}
.status-board-notifications__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
}
.status-board-notifications__row > :last-child { flex-shrink: 0; }
.status-board-notifications__label {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
}
.status-board-notifications__options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin-top: 12px;
}
.status-board-notifications__sound {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 28px;
  font-size: 13px;
  color: var(--dsw-alias-label-secondary);
}
.status-board-notifications__result[data-status="sent"] { color: var(--dsw-alias-state-success-primary); }
.status-board-notifications__result[data-status="denied"],
.status-board-notifications__result[data-status="unavailable"] { color: var(--dsw-alias-state-error-primary); }
.status-board-notifications__switch {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  width: 34px;
  height: 20px;
  padding: 2px;
  border: 1px solid transparent;
  border-radius: 20px;
  background: var(--dsw-alias-bg-layer-3);
  cursor: pointer;
}
.status-board-notifications__switch > span {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--dsw-alias-bg-layer-1);
}
.status-board-notifications__switch[aria-checked="true"] {
  justify-content: flex-end;
  background: var(--dsw-alias-state-business-primary);
}
.status-board-notifications__button {
  min-height: 28px;
  padding: 2px 10px;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: inherit;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.status-board-notifications__switch:disabled,
.status-board-notifications__button:disabled { opacity: .5; cursor: default; }
.status-board-notifications__switch:focus-visible,
.status-board-notifications__button:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}
`

function FallbackSwitch({ checked, disabled, label, onChange }: SwitchProps) {
  return (
    <button
      className="status-board-notifications__switch" type="button" role="switch" aria-label={label}
      aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)}
    >
      <span aria-hidden="true" />
    </button>
  )
}

function FallbackButton({ children, 'aria-label': label, disabled, onClick }: ButtonProps) {
  return (
    <button className="status-board-notifications__button" type="button" aria-label={label} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  )
}

/** Share the view between the bundle pane and the dedicated settings section. */
export function NotificationSettings({ preferences, store, controls, standalone }: Props & {
  readonly controls?: NotificationControls | undefined
  readonly standalone?: boolean
}) {
  const settings = useSyncExternalStore(preferences.subscribe, preferences.getSnapshot, preferences.getSnapshot)
  const { locale } = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
  const t = createTranslate(locale)
  const titleId = useId()
  const [permission, setPermission] = useState(getNotificationPermission)
  const [activity, setActivity] = useState<NoticeActivity | undefined>(readNoticeActivity)
  const [result, setResult] = useState<{ kind?: NoticeKind; status: 'sent' | 'unavailable' }>()
  const [action, setAction] = useState<NoticeKind | 'enable'>()
  const badgeSupported = supportsAppBadge()
  // The activation fallback only exists for the Desktop shell, so the switch
  // reports unavailable elsewhere instead of pretending to do something.
  const desktop = isDesktopApp()
  const Switch = controls?.Switch ?? FallbackSwitch
  const Button = controls?.Button ?? FallbackButton

  useEffect(() => {
    const refreshPermission = () => {
      setPermission(getNotificationPermission())
      // The click that this page reports happens outside it, so re-read the
      // marker whenever the page is looked at again.
      setActivity(readNoticeActivity())
    }
    window.addEventListener('focus', refreshPermission)
    document.addEventListener('visibilitychange', refreshPermission)
    return () => {
      window.removeEventListener('focus', refreshPermission)
      document.removeEventListener('visibilitychange', refreshPermission)
    }
  }, [])

  async function handleNotificationAction(kind?: NoticeKind): Promise<void> {
    const current = getNotificationPermission()
    if (current === 'unavailable') return
    setAction(kind ?? 'enable')
    setResult(undefined)
    try {
      const updated = current === 'default' ? await Notification.requestPermission() : current
      setPermission(updated)
      if (kind === undefined || updated !== 'granted') return
      const sound = kind === 'decision' ? settings.decisionSound : settings.completedSound
      const triggered = showNotification(t(`notification.${kind}`), {
        body: t('notification.testBody'),
        silent: !sound,
      }, () => {
        // A test toast can confirm the Desktop focus path without waiting for a
        // real session event.
        requestDesktopFocus()
      })
      setResult({ kind, status: triggered ? 'sent' : 'unavailable' })
    } catch {
      setResult({ ...(kind === undefined ? {} : { kind }), status: 'unavailable' })
    } finally {
      setAction(undefined)
    }
  }

  return (
    <section className="status-board-notifications" aria-labelledby={titleId}>
      <style>{SETTINGS_CSS}</style>
      <header className="status-board-notifications__header">
        <h2 className="status-board-notifications__title" id={titleId}>
          {t(standalone ? 'panel.title' : 'notification.settings')}
        </h2>
        <p className="status-board-notifications__hint">{t('notification.help')}</p>
        {permission === 'default' && (
          <div className="status-board-notifications__row">
            <p className="status-board-notifications__hint" role="status">{t('notification.permissionRequired')}</p>
            <Button
              aria-label={t('notification.enable')} size="sm" variant="ghost" disabled={action !== undefined}
              onClick={() => { void handleNotificationAction() }}
            >
              {t('notification.enable')}
            </Button>
          </div>
        )}
        {(permission === 'denied' || permission === 'unavailable') && (
          <p className="status-board-notifications__hint" role="status">{t(`notification.${permission}`)}</p>
        )}
        {result?.kind === undefined && result?.status === 'unavailable' && (
          <p className="status-board-notifications__hint" role="status">{t('notification.unavailable')}</p>
        )}
        {activity !== undefined && (
          <p
            className="status-board-notifications__hint status-board-notifications__result"
            data-status={activity.ok ? 'sent' : 'denied'} role="status"
          >
            {t('notification.lastClick', { time: new Date(activity.at).toLocaleTimeString() })}
            {activity.ok || activity.error === undefined ? '' : ` ${t('notification.lastClickFailed', { message: activity.error })}`}
          </p>
        )}
      </header>
      {KINDS.map(kind => {
        const sound = kind === 'decision' ? 'decisionSound' : 'completedSound'
        const label = t(`notification.${kind}`)
        const sectionId = titleId + '-' + kind
        return (
          <section className="status-board-notifications__section" key={kind} aria-labelledby={sectionId}>
            <div className="status-board-notifications__row">
              <div>
                <h3 className="status-board-notifications__label" id={sectionId}>{label}</h3>
                <p className="status-board-notifications__hint">{t(`notification.${kind}Description`)}</p>
              </div>
              <Switch label={label} checked={settings[kind]} onChange={checked => preferences.set(kind, checked)} />
            </div>
            <div className="status-board-notifications__options">
              <div className="status-board-notifications__sound">
                <span>{t('notification.soundLabel')}</span>
                <Switch
                  label={t('notification.sound', { kind: label })}
                  checked={settings[sound]}
                  disabled={!settings[kind]}
                  onChange={checked => preferences.set(sound, checked)}
                />
              </div>
              <Button
                aria-label={t('notification.test', { kind: label })} size="sm" variant="ghost"
                disabled={permission === 'denied' || permission === 'unavailable' || action !== undefined}
                onClick={() => { void handleNotificationAction(kind) }}
              >
                {t(action === kind ? 'notification.testing' : 'notification.sendTest')}
              </Button>
            </div>
            {result?.kind === kind && (
              <p
                className="status-board-notifications__hint status-board-notifications__result"
                data-status={result.status} role="status"
              >
                {t(`notification.${result.status}`)}
              </p>
            )}
          </section>
        )
      })}
      <div className="status-board-notifications__section status-board-notifications__row">
        <div>
          <h3 className="status-board-notifications__label">{t('notification.returnOnActivate')}</h3>
          <p className="status-board-notifications__hint">
            {t(desktop ? 'notification.returnOnActivateDescription' : 'notification.returnOnActivateUnavailable')}
          </p>
        </div>
        <Switch
          label={t('notification.returnOnActivate')} checked={desktop && settings.returnOnActivate} disabled={!desktop}
          onChange={checked => preferences.set('returnOnActivate', checked)}
        />
      </div>
      <div className="status-board-notifications__section status-board-notifications__row">
        <div>
          <h3 className="status-board-notifications__label">{t('notification.badge')}</h3>
          <p className="status-board-notifications__hint">
            {t(badgeSupported ? 'notification.badgeDescription' : 'notification.badgeUnavailable')}
          </p>
        </div>
        <Switch
          label={t('notification.badge')} checked={badgeSupported && settings.badge} disabled={!badgeSupported}
          onChange={checked => preferences.set('badge', checked)}
        />
      </div>
    </section>
  )
}

/** Keep the installed web app icon in sync on platforms with an app badge API. */
export function NotificationBadge({ preferences, store, useSessionStatus, hiddenCompletion }: Props & {
  readonly useSessionStatus?: UseSessionStatus | undefined
  readonly hiddenCompletion?: HiddenCompletionSource | undefined
}) {
  const settings = useSyncExternalStore(preferences.subscribe, preferences.getSnapshot, preferences.getSnapshot)
  const { sessions } = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
  const statuses = useSessionStatusMap(useSessionStatus, hiddenCompletion)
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
