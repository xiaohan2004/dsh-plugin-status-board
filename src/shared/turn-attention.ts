/** Publish whether the latest turn stopped and still needs a human to resume it. */

export const STATUS_BOARD_TURN_ATTENTION = 'statusBoardTurnAttention'

/** The DSH session event fields used by this projection. */
export interface TurnAttentionEvent {
  readonly type: string
  readonly data?: {
    readonly inherited?: boolean
    readonly reason?: {
      readonly kind: string
      readonly reason?: { readonly kind: string; readonly reason?: string }
    }
  }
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
