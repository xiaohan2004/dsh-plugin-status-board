/** Follow the Session UI's published human interactions without handling answers. */

interface Observable<T> {
  getSnapshot(): T
  subscribe(listener: () => void): () => void
}

interface PendingInteraction {
  readonly kind: string
}

/** The two read-only snapshot shapes supplied by Harness Client profiles. */
export interface UiSessionInteractionSources {
  readonly sessionStatus?: Observable<ReadonlyMap<string, {
    readonly pendingInteraction?: PendingInteraction | undefined
  }>> | undefined
  readonly pendingInteractions?: Observable<ReadonlyMap<string, PendingInteraction>> | undefined
}

export type PendingInteractionsFace = Observable<ReadonlySet<string>>

/** Adapt the optional UI Session service to the board's decision input. */
export function createPendingInteractionSource() {
  const empty: ReadonlySet<string> = new Set()
  const listeners = new Set<() => void>()
  let snapshot = empty

  function publish(next: ReadonlySet<string>) {
    if (snapshot.size === next.size && [...next].every(id => snapshot.has(id))) return
    snapshot = next
    for (const listener of listeners) listener()
  }

  function follow<T>(source: Observable<ReadonlyMap<string, T>>, kindOf: (value: T) => string | undefined) {
    const refresh = () => {
      const pending = new Set<string>()
      for (const [id, value] of source.getSnapshot()) {
        const kind = kindOf(value)
        if (typeof kind === 'string' && kind.length > 0) pending.add(id)
      }
      publish(pending)
    }
    const unsubscribe = source.subscribe(refresh)
    refresh()
    return () => {
      unsubscribe()
      publish(empty)
    }
  }

  const face: PendingInteractionsFace = {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
  }

  return {
    face,
    connect(uiSession: UiSessionInteractionSources | undefined): (() => void) | undefined {
      if (uiSession?.pendingInteractions !== undefined) {
        return follow(uiSession.pendingInteractions, interaction => interaction.kind)
      }
      if (uiSession?.sessionStatus !== undefined) {
        return follow(uiSession.sessionStatus, status => status.pendingInteraction?.kind)
      }
      return undefined
    },
  }
}
