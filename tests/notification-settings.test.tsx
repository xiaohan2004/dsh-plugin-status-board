import { createElement, type ComponentType } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { apply, type ClientContext } from '../src/client/index.tsx'

it('registers device notification controls in the DSH bundle settings slot', () => {
  let config: ComponentType | undefined
  const disposers: Array<() => void> = []
  const ctx: ClientContext = {
    slots: {
      inject: (_slot, register) => register(),
      register(options, component) {
        if (options.name === 'plugins.bundle.config' && options.key === 'dsh-plugin-status-board') {
          config = component as ComponentType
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
  try {
    apply(ctx)
    if (config === undefined) throw new Error('Missing bundle settings renderer')
    const html = renderToStaticMarkup(createElement(config))
    expect(html).toContain('System notifications')
    expect(html).toContain('Sound for Needs my decision')
    expect(html).toContain('Sound for Completed unread')
    expect(html).toContain('Test Needs my decision')
    expect(html).toContain('Test Completed unread')
    expect(html.match(/checked=""/g)).toHaveLength(5)
  } finally {
    for (const dispose of disposers.reverse()) dispose()
  }
})
