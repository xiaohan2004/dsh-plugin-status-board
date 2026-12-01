/** Follow terminal turn events rather than viewing or retry attempts. */
import { describe, expect, it } from 'vitest'
import { foldTurnAttention, foldTurnCompletion, type TurnAttentionEvent } from '../src/shared/turn-attention.ts'

describe('foldTurnAttention', () => {
  it('marks a terminal error and keeps it through viewing and ordinary reloads', () => {
    const events: TurnAttentionEvent[] = [
      { type: 'turn/start' },
      { type: 'turn/end', data: { reason: { kind: 'error' } } },
      { type: 'session/title' },
      { type: 'session/end-seed', data: {} },
    ]
    expect(events.reduce(foldTurnAttention, false)).toBe(true)
  })

  it('waits for the final outcome when DSH can still retry', () => {
    const events: TurnAttentionEvent[] = [
      { type: 'turn/start' },
      { type: 'step/start' },
      { type: 'assistant/attempt' },
      { type: 'step/end' },
    ]
    expect(events.reduce(foldTurnAttention, false)).toBe(false)
    events.push({ type: 'turn/end', data: { reason: { kind: 'completed' } } })
    expect(events.reduce(foldTurnAttention, false)).toBe(false)
  })

  it('marks crash recovery and a cancellation that requires signing in again', () => {
    expect(foldTurnAttention(false, { type: 'turn/end', data: { reason: { kind: 'interrupted' } } })).toBe(true)
    expect(foldTurnAttention(false, {
      type: 'turn/end',
      data: { reason: { kind: 'aborted', reason: { kind: 'hook', reason: 'deepseek-account/signed-out' } } },
    })).toBe(true)
  })

  it('clears the decision on a new attempt, a clean end or a user stop', () => {
    expect(foldTurnAttention(true, { type: 'turn/start' })).toBe(false)
    expect(foldTurnAttention(true, { type: 'turn/end', data: { reason: { kind: 'completed' } } })).toBe(false)
    expect(foldTurnAttention(true, {
      type: 'turn/end',
      data: { reason: { kind: 'aborted', reason: { kind: 'user' } } },
    })).toBe(false)
  })

  it('does not carry a failure into a forked session', () => {
    expect(foldTurnAttention(true, { type: 'session/end-seed', data: { inherited: true } })).toBe(false)
    expect(foldTurnAttention(false, { type: 'turn/end', data: { reason: { kind: 'forked' } } })).toBe(false)
  })
})

describe('foldTurnCompletion', () => {
  it('publishes the committed sequence of each normal ending', () => {
    expect(foldTurnCompletion(null, { type: 'turn/end', seq: 12, data: { reason: { kind: 'completed' } } })).toBe(12)
    expect(foldTurnCompletion(12, { type: 'turn/start', seq: 13 })).toBe(12)
    expect(foldTurnCompletion(12, { type: 'turn/end', seq: 18, data: { reason: { kind: 'completed' } } })).toBe(18)
  })

  it('does not publish an error, user stop or inherited completion as a success', () => {
    for (const kind of ['error', 'aborted', 'interrupted']) {
      expect(foldTurnCompletion(12, { type: 'turn/end', seq: 18, data: { reason: { kind } } })).toBeNull()
    }
    expect(foldTurnCompletion(12, { type: 'session/end-seed', data: { inherited: true } })).toBeNull()
  })
})
