/**
 * Host half: the config route and the Loader schema.
 *
 * Pin the route contract and the registration of the turn-attention projection.
 */
import { describe, expect, it } from 'vitest'
import { apply, Config, createConfigHandler, createFocusHandler } from '../src/index.ts'
import { CONFIG_DEFAULTS, resolveConfig } from '../src/shared/config.ts'
import {
  STATUS_BOARD_CONFIG_MARKER,
  STATUS_BOARD_CONFIG_PATH,
  STATUS_BOARD_FOCUS_MARKER,
  STATUS_BOARD_FOCUS_PATH,
} from '../src/shared/route.ts'
import {
  foldTurnAttention, foldTurnCompletion, STATUS_BOARD_TURN_ATTENTION, STATUS_BOARD_TURN_COMPLETION,
} from '../src/shared/turn-attention.ts'
import type { RouteRequest, RouteResponse, WebRoute } from '../src/index.ts'

/** A response recorder standing in for the web server's response object. */
function recorder(): {
  response: RouteResponse
  status(): number
  headers(): Record<string, string>
  body(): unknown
  raw(): string
} {
  let status = 0
  let headers: Record<string, string> = {}
  let body = ''
  const response: RouteResponse = {
    statusCode: 0,
    writeHead(code, nextHeaders) {
      status = code
      headers = nextHeaders ?? {}
    },
    end(payload) {
      body = payload ?? ''
    },
  }
  return {
    response,
    status: () => status,
    headers: () => headers,
    body: () => JSON.parse(body === '' ? 'null' : body) as unknown,
    raw: () => body,
  }
}

/** Call the handler with one request. */
function call(handler: ReturnType<typeof createConfigHandler>, request: RouteRequest) {
  const sink = recorder()
  handler(request, sink.response)
  return sink
}

describe('createFocusHandler', () => {
  const json = { 'content-type': 'application/json' }

  it('raises the desktop window on a JSON POST', () => {
    let raised = 0
    const sink = recorder()
    createFocusHandler(() => { raised += 1; return true })({ method: 'POST', headers: json }, sink.response)
    expect(raised).toBe(1)
    expect(sink.status()).toBe(202)
    expect(sink.body()).toEqual({ marker: STATUS_BOARD_FOCUS_MARKER, raised: true })
  })

  it('accepts a JSON content type with parameters and any header casing', () => {
    let raised = 0
    const sink = recorder()
    createFocusHandler(() => { raised += 1; return true })(
      { method: 'post', headers: { 'Content-Type': 'application/json; charset=utf-8' } },
      sink.response,
    )
    expect(raised).toBe(1)
    expect(sink.status()).toBe(202)
  })

  it('reports a skipped raise without failing the request', () => {
    const sink = recorder()
    createFocusHandler(() => false)({ method: 'POST', headers: json }, sink.response)
    expect(sink.status()).toBe(202)
    expect(sink.body()).toEqual({ marker: STATUS_BOARD_FOCUS_MARKER, raised: false })
  })

  it('refuses every other method and advertises POST', () => {
    let raised = 0
    for (const method of ['GET', 'PUT', 'DELETE', 'HEAD', 'OPTIONS']) {
      const sink = recorder()
      createFocusHandler(() => { raised += 1; return true })({ method, headers: json }, sink.response)
      expect(sink.status(), method).toBe(405)
      expect(sink.headers().allow, method).toBe('POST')
    }
    expect(raised).toBe(0)
  })

  it('refuses a post a cross-site form could forge', () => {
    let raised = 0
    const raise = () => { raised += 1; return true }
    for (const headers of [
      undefined,
      { 'content-type': 'text/plain' },
      { 'content-type': 'application/x-www-form-urlencoded' },
      { 'content-type': 'multipart/form-data; boundary=x' },
    ]) {
      const sink = recorder()
      createFocusHandler(raise)({ method: 'POST', ...(headers === undefined ? {} : { headers }) }, sink.response)
      expect(sink.status()).toBe(415)
      expect(sink.headers()['cache-control']).toBe('no-store')
    }
    expect(raised).toBe(0)
  })
})

describe('createConfigHandler', () => {
  const config = resolveConfig({ recentWindowHours: 48, maxRecent: 7, defaultCollapsed: 'all', showEmptyBuckets: false })

  it('answers GET with the resolved configuration and a marker', () => {
    const sink = call(createConfigHandler(config), { method: 'GET' })
    expect(sink.status()).toBe(200)
    expect(sink.body()).toEqual({ marker: STATUS_BOARD_CONFIG_MARKER, config })
  })

  it('serves JSON that a browser must not cache', () => {
    const sink = call(createConfigHandler(config), { method: 'GET' })
    expect(sink.headers()['content-type']).toContain('application/json')
    expect(sink.headers()['cache-control']).toBe('no-store')
  })

  it('treats a missing method as GET', () => {
    const sink = call(createConfigHandler(config), {})
    expect(sink.status()).toBe(200)
  })

  it('answers HEAD with headers but no body', () => {
    const sink = call(createConfigHandler(config), { method: 'HEAD' })
    expect(sink.status()).toBe(200)
    expect(sink.raw()).toBe('')
    // The length header still describes the GET representation.
    expect(Number(sink.headers()['content-length'])).toBeGreaterThan(0)
  })

  it('refuses every other method without leaking the payload and advertises Allow', () => {
    for (const method of ['POST', 'PUT', 'DELETE', 'PATCH']) {
      const sink = call(createConfigHandler(config), { method })
      expect(sink.status(), method).toBe(405)
      expect(sink.headers().allow, method).toBe('GET, HEAD')
      expect(sink.body()).toEqual({ marker: STATUS_BOARD_CONFIG_MARKER, error: 'method-not-allowed' })
    }
  })

  it('publishes defaults when the row carries no config', () => {
    const sink = call(createConfigHandler(resolveConfig(undefined)), { method: 'GET' })
    expect((sink.body() as { config: unknown }).config).toEqual(CONFIG_DEFAULTS)
  })
})

describe('Config schema', () => {
  it('is an object schema exposing the four documented fields', () => {
    const shape = (Config as unknown as { dict: Record<string, unknown> }).dict
    expect(Object.keys(shape).sort()).toEqual(['defaultCollapsed', 'maxRecent', 'recentWindowHours', 'showEmptyBuckets'])
  })

  it('accepts an empty object so a bare row activates', () => {
    expect(Config({})).toBeTruthy()
  })

  it('rejects a window outside the documented bounds', () => {
    expect(() => Config({ recentWindowHours: 0 })).toThrow()
    expect(() => Config({ recentWindowHours: 100_000 })).toThrow()
  })

  it('rejects an unknown collapse mode', () => {
    expect(() => Config({ defaultCollapsed: 'everything' as never })).toThrow()
  })
})

describe('apply', () => {
  /**
   * A context recording the effects it is asked to own.
   *
   * `effect` mirrors cordis: the callback runs once at registration and the
   * disposer it returns is what unload calls. Re-running the callback on unload
   * (an earlier, wrong model) would register a second route and hide the very
   * leak this suite is meant to catch.
   */
  function fakeContext(options: { withWebServer: boolean }) {
    const routes: WebRoute[] = []
    const disposers: Array<() => unknown> = []
    const logs: string[] = []
    const ctx = {
      get(name: string) {
        if (name === 'webServer' && options.withWebServer) {
          return {
            register(route: WebRoute) {
              routes.push(route)
              return () => {
                const index = routes.indexOf(route)
                if (index >= 0) routes.splice(index, 1)
              }
            },
          }
        }
        return undefined
      },
      effect(callback: () => unknown) {
        const disposer = callback()
        disposers.push(typeof disposer === 'function' ? (disposer as () => unknown) : () => {})
        return disposer
      },
      logger: { debug: (message: string) => logs.push(message) },
    }
    return { ctx, routes, disposers, logs }
  }

  it('registers one exact-path config route and one focus route', () => {
    const { ctx, routes } = fakeContext({ withWebServer: true })
    apply(ctx, undefined)
    expect(routes.map(route => route.path)).toEqual([STATUS_BOARD_CONFIG_PATH, STATUS_BOARD_FOCUS_PATH])
    expect(routes.every(route => route.kind === 'exact')).toBe(true)
  })

  it('serves the row config through the registered route', () => {
    const { ctx, routes } = fakeContext({ withWebServer: true })
    apply(ctx, { recentWindowHours: 6, maxRecent: 3 })
    const route = routes.find(candidate => candidate.path === STATUS_BOARD_CONFIG_PATH)
    expect(route).toBeDefined()
    const sink = recorder()
    route?.handler({ method: 'GET' }, sink.response)
    expect((sink.body() as { config: { recentWindowHours: number } }).config.recentWindowHours).toBe(6)
  })

  it('answers the registered focus route without launching a window helper', () => {
    const { ctx, routes } = fakeContext({ withWebServer: true })
    let raised = 0
    apply(ctx, undefined, { focus: { raise: () => { raised += 1; return false } } })
    const route = routes.find(candidate => candidate.path === STATUS_BOARD_FOCUS_PATH)
    expect(route).toBeDefined()
    const sink = recorder()
    expect(() => route?.handler({ method: 'POST', headers: { 'content-type': 'application/json' } }, sink.response)).not.toThrow()
    expect(raised).toBe(1)
    expect(sink.status()).toBe(202)
    expect(sink.body()).toEqual({ marker: STATUS_BOARD_FOCUS_MARKER, raised: false })
  })

  it('keeps the focus route out of a GET handler path', () => {
    const { ctx, routes } = fakeContext({ withWebServer: true })
    let raised = 0
    apply(ctx, undefined, { focus: { raise: () => { raised += 1; return true } } })
    const route = routes.find(candidate => candidate.path === STATUS_BOARD_FOCUS_PATH)
    const sink = recorder()
    route?.handler({ method: 'GET' }, sink.response)
    expect(sink.status()).toBe(405)
    expect(raised).toBe(0)
  })

  it('still activates without a web server, registering no route', () => {
    const { ctx, routes, logs } = fakeContext({ withWebServer: false })
    expect(() => apply(ctx, undefined)).not.toThrow()
    expect(routes).toHaveLength(0)
    // Activation is still observable in the log: a headless composition is a
    // supported deployment, not a silent failure.
    expect(logs).toHaveLength(1)
  })

  it('logs the resolved configuration at activation', () => {
    const { ctx, logs } = fakeContext({ withWebServer: true })
    apply(ctx, { recentWindowHours: 12, maxRecent: 9 })
    expect(logs.join('\n')).toContain('window=12h')
    expect(logs.join('\n')).toContain('cap=9')
  })

  it('owns the routes through effects so unloading removes them', () => {
    const { ctx, routes, disposers } = fakeContext({ withWebServer: true })
    apply(ctx, undefined)
    expect(disposers).toHaveLength(2)
    expect(routes).toHaveLength(2)
    for (const dispose of disposers) dispose()
    expect(routes).toHaveLength(0)
  })

  it('tolerates a context without a logger', () => {
    const { ctx } = fakeContext({ withWebServer: true })
    const bare = { get: ctx.get, effect: ctx.effect }
    expect(() => apply(bare, undefined)).not.toThrow()
  })

  it('waits for a late-mounting web server through ctx.inject', () => {
    const routes: WebRoute[] = []
    const late = {
      get: () => undefined,
      effect: (callback: () => unknown) => callback(),
      inject: (deps: readonly string[], callback: (ctx: never) => unknown) => {
        if (deps.includes('sessionProjections')) return
        // The plugin must ask for the service rather than read it once.
        expect(deps).toContain('webServer')
        // Simulate the service arriving later: the callback runs then.
        callback({
          get: (name: string) =>
            name === 'webServer'
              ? {
                  register(route: WebRoute) {
                    routes.push(route)
                    return () => {}
                  },
                }
              : undefined,
          effect: (inner: () => unknown) => inner(),
        } as never)
      },
    }
    apply(late as never, undefined)
    expect(routes.map(route => route.path)).toEqual([STATUS_BOARD_CONFIG_PATH, STATUS_BOARD_FOCUS_PATH])
  })

  it('registers the turn projections when the service becomes available', async () => {
    const pending: Promise<unknown>[] = []
    const definitions: unknown[] = []
    apply({
      get: () => undefined,
      effect: () => {},
      inject(deps, callback) {
        if (!deps.includes('sessionProjections')) return
        callback({
          get: (name) => name === 'sessionProjections'
            ? { async register(definition: unknown) { definitions.push(definition) } }
            : undefined,
          effect: (fn) => pending.push(Promise.resolve(fn())),
        })
      },
    })
    await Promise.all(pending)
    expect(definitions).toEqual([
      expect.objectContaining({ key: STATUS_BOARD_TURN_ATTENTION, stateVersion: 1, apply: foldTurnAttention }),
      expect.objectContaining({
        key: STATUS_BOARD_TURN_COMPLETION,
        stateVersion: 1,
        apply: foldTurnCompletion,
        wire: expect.objectContaining({
          view: expect.any(Function),
          viewSchema: expect.objectContaining({ parse: expect.any(Function) }),
        }),
      }),
    ])
  })
})
