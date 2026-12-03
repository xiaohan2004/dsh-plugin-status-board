/** Follow the Session UI's published human interactions without handling answers. */

interface Observable<T> {
  getSnapshot(): T
  subscribe(listener: () => void): () => void
}

interface PendingInteraction {
  readonly kind: string
  readonly key?: string | undefined
  readonly callId?: string | undefined
}

/** The two read-only snapshot shapes supplied by Harness Client profiles. */
export interface UiSessionInteractionSources {
  readonly sessionStatus?: Observable<ReadonlyMap<string, {
    readonly pendingInteraction?: PendingInteraction | undefined
  }>> | undefined
  readonly pendingInteractions?: Observable<ReadonlyMap<string, PendingInteraction>> | undefined
}

export interface PendingInteractionsFace extends Observable<ReadonlySet<string>> {
  getKey?(sessionId: string): string | undefined
}

function interactionKey(interaction: PendingInteraction): string | undefined {
  if ((interaction.kind === 'question' || interaction.kind === 'plan-review') &&
    typeof interaction.callId === 'string' && interaction.callId.length > 0) {
    // The same question can move between the live UI and the Host projection.
    return `question:${interaction.callId}`
  }
  return typeof interaction.key === 'string' && interaction.key.length > 0
    ? `interaction:${interaction.key}`
    : undefined
}

/** Adapt the optional UI Session service to the board's decision input. */
export function createPendingInteractionSource() {
  const empty: ReadonlySet<string> = new Set()
  const listeners = new Set<() => void>()
  let snapshot = empty
  let keys: ReadonlyMap<string, string | undefined> = new Map()

  function publish(next: ReadonlyMap<string, string | undefined>) {
    if (keys.size === next.size && [...next].every(([id, key]) => keys.has(id) && keys.get(id) === key)) return
    keys = next
    snapshot = next.size === 0 ? empty : new Set(next.keys())
    for (const listener of listeners) listener()
  }

  function follow<T>(source: Observable<ReadonlyMap<string, T>>, interactionOf: (value: T) => PendingInteraction | undefined) {
    const refresh = () => {
      const pending = new Map<string, string | undefined>()
      for (const [id, value] of source.getSnapshot()) {
        const interaction = interactionOf(value)
        if (typeof interaction?.kind === 'string' && interaction.kind.length > 0) {
          pending.set(id, interactionKey(interaction))
        }
      }
      publish(pending)
    }
    const unsubscribe = source.subscribe(refresh)
    refresh()
    return () => {
      unsubscribe()
      publish(new Map())
    }
  }

  const face: PendingInteractionsFace = {
    getSnapshot: () => snapshot,
    getKey: sessionId => keys.get(sessionId),
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
  }

  return {
    face,
    connect(uiSession: UiSessionInteractionSources | undefined): (() => void) | undefined {
      if (uiSession?.pendingInteractions !== undefined) {
        return follow(uiSession.pendingInteractions, interaction => interaction)
      }
      if (uiSession?.sessionStatus !== undefined) {
        return follow(uiSession.sessionStatus, status => status.pendingInteraction)
      }
      return undefined
    },
  }
}
