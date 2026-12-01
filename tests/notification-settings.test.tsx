import { createElement, type ComponentType } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { apply, type ClientContext } from '../src/client/index.tsx'
import type { NotificationControls } from '../src/client/NotificationSettings.tsx'

it('places the settings section after the built-in tabs and reuses DSH controls in both views', () => {
  let config: ComponentType | undefined
  let section: ComponentType | undefined
  let sectionOptions: Record<string, unknown> | undefined
  const disposers: Array<() => void> = []
  const ctx: ClientContext = {
    slots: {
      inject: (_slot, register) => register(),
      register(options, component) {
        if (options.name === 'plugins.bundle.config' && options.key === 'dsh-plugin-status-board') {
          config = component as ComponentType
        }
        if (options.name === 'settings.section') {
          sectionOptions = options
          section = component as ComponentType
        }
        return () => {}
      },
    },
    sessions: { list: { getSnapshot: () => ({ byId: {} }), subscribe: () => () => {} } },
    locale: { getSnapshot: () => ({ active: 'en' }), subscribe: () => () => {}, register: () => () => {} },
    effect(callback) {
      const dispose = callback()
      if (typeof dispose === 'function') disposers.push(() => { dispose() })
    },
    get: () => undefined,
    inject: () => {},
  }
  const controls: NotificationControls = {
    Switch: props => (
      <button data-dsh="switch" role="switch" aria-checked={props.checked} aria-label={props.label} disabled={props.disabled} />
    ),
    Button: props => <button data-dsh="button" aria-label={props['aria-label']} disabled={props.disabled}>{props.children}</button>,
  }
  try {
    apply(ctx, () => controls)
    if (config === undefined || section === undefined) throw new Error('Missing notification settings renderer')
    expect(sectionOptions).toMatchObject({ id: 'status-board-notifications', order: 30 })
    expect(typeof sectionOptions?.label === 'function' && sectionOptions.label()).toBe('Session Status Board')
    const standalone = renderToStaticMarkup(createElement(section))
    expect(standalone).toMatch(/<h2 [^>]+>Session Status Board<\/h2>/)
    const html = renderToStaticMarkup(createElement(config))
    expect(html).toContain('System notifications')
    expect(html).toContain('Sound for Needs my decision')
    expect(html).toContain('Sound for Completed unread')
    expect(html).toContain('Test Needs my decision')
    expect(html).toContain('Test Completed unread')
    for (const view of [html, standalone]) {
      expect(view.match(/data-dsh="switch"/g)).toHaveLength(5)
      expect(view.match(/aria-checked="true"/g)).toHaveLength(4)
      expect(view.match(/data-dsh="button"/g)).toHaveLength(2)
    }
  } finally {
    for (const dispose of disposers.reverse()) dispose()
  }
})
