/** Cover both read-only views of pending human interactions exposed by DSH. */
import { describe, expect, it, vi } from 'vitest'
import { createPendingInteractionSource } from '../src/client/pending-interactions.ts'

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

type SessionStatus = { readonly pendingInteraction?: { readonly kind: string } }

describe('createPendingInteractionSource', () => {
  it('tracks approvals, questions, plan reviews and additional registered request kinds', () => {
    const sessionStatus = observable(new Map<string, SessionStatus>([
      ['blocking', { pendingInteraction: { kind: 'question' } }],
      ['plan', { pendingInteraction: { kind: 'plan-review' } }],
      ['approval', { pendingInteraction: { kind: 'approval' } }],
      ['extension', { pendingInteraction: { kind: 'plugin-human-input' } }],
      ['idle', {}],
    ]))
    const source = createPendingInteractionSource()
    source.connect({ sessionStatus })
    expect(source.face.getSnapshot()).toEqual(new Set(['blocking', 'plan', 'approval', 'extension']))
  })

  it('updates on settlement, clears on disconnect and ignores later publications', () => {
    const sessionStatus = observable(new Map<string, SessionStatus>())
    const source = createPendingInteractionSource()
    const listener = vi.fn()
    source.face.subscribe(listener)
    const disconnect = source.connect({ sessionStatus })

    sessionStatus.publish(new Map([['session', { pendingInteraction: { kind: 'approval' } }]]))
    expect(source.face.getSnapshot()).toEqual(new Set(['session']))
    const current = source.face.getSnapshot()
    sessionStatus.publish(new Map([['session', { pendingInteraction: { kind: 'plan-review' } }]]))
    expect(source.face.getSnapshot()).toBe(current)
    sessionStatus.publish(new Map())
    expect(source.face.getSnapshot().size).toBe(0)

    sessionStatus.publish(new Map([['session', { pendingInteraction: { kind: 'question' } }]]))
    disconnect?.()
    expect(source.face.getSnapshot().size).toBe(0)
    sessionStatus.publish(new Map([['other', { pendingInteraction: { kind: 'question' } }]]))
    expect(source.face.getSnapshot().size).toBe(0)
    expect(listener).toHaveBeenCalledTimes(4)
  })

  it('accepts the dedicated pending-interactions snapshot', () => {
    const sessionStatus = observable(new Map([['legacy', { pendingInteraction: { kind: 'question' } }]]))
    const pendingInteractions = observable(new Map([['session', { kind: 'approval' }]]))
    const source = createPendingInteractionSource()
    source.connect({ pendingInteractions, sessionStatus })
    expect(source.face.getSnapshot()).toEqual(new Set(['session']))
  })

  it('leaves the board empty when no Session UI interaction source is exposed', () => {
    const source = createPendingInteractionSource()
    expect(source.connect(undefined)).toBeUndefined()
    expect(source.connect({})).toBeUndefined()
    expect(source.face.getSnapshot().size).toBe(0)
  })
})
