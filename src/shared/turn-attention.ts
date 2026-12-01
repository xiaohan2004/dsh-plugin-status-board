/** Publish whether the latest turn stopped and still needs a human to resume it. */

export const STATUS_BOARD_TURN_ATTENTION = 'statusBoardTurnAttention'
export const STATUS_BOARD_TURN_COMPLETION = 'statusBoardTurnCompletion'

/** The DSH session event fields used by this projection. */
export interface TurnAttentionEvent {
  readonly type: string
  readonly seq?: number
  readonly data?: {
    readonly inherited?: boolean
    readonly reason?: {
      readonly kind: string
      readonly reason?: { readonly kind: string; readonly reason?: string }
    }
  }
}

/** Keep the committed end sequence so consecutive successful turns are distinct. */
export function foldTurnCompletion(state: number | null, event: TurnAttentionEvent): number | null {
  if (event.type === 'session/end-seed' && event.data?.inherited === true) return null
  if (event.type !== 'turn/end') return state
  return event.data?.reason?.kind === 'completed' &&
    typeof event.seq === 'number' && Number.isSafeInteger(event.seq) && event.seq >= 0
    ? event.seq
    : null
}

export function foldTurnAttention(state: boolean, event: TurnAttentionEvent): boolean {
  if (event.type === 'turn/start') return false
  // A fork must not inherit its parent's failure. Restoring the same session
  // emits an ordinary end-seed marker and keeps the previous turn's result.
  if (event.type === 'session/end-seed' && event.data?.inherited === true) return false
  if (event.type !== 'turn/end') return state
  const reason = event.data?.reason
  if (reason?.kind === 'error' || reason?.kind === 'interrupted') return true
  return reason?.kind === 'aborted' && reason.reason?.kind === 'hook' &&
    reason.reason.reason === 'deepseek-account/signed-out'
}
