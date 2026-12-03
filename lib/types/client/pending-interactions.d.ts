/** Follow the Session UI's published human interactions without handling answers. */
interface Observable<T> {
    getSnapshot(): T;
    subscribe(listener: () => void): () => void;
}
interface PendingInteraction {
    readonly kind: string;
    readonly key?: string | undefined;
    readonly callId?: string | undefined;
}
/** The two read-only snapshot shapes supplied by Harness Client profiles. */
export interface UiSessionInteractionSources {
    readonly sessionStatus?: Observable<ReadonlyMap<string, {
        readonly pendingInteraction?: PendingInteraction | undefined;
    }>> | undefined;
    readonly pendingInteractions?: Observable<ReadonlyMap<string, PendingInteraction>> | undefined;
}
export interface PendingInteractionsFace extends Observable<ReadonlySet<string>> {
    getKey?(sessionId: string): string | undefined;
}
/** Adapt the optional UI Session service to the board's decision input. */
export declare function createPendingInteractionSource(): {
    face: PendingInteractionsFace;
    connect(uiSession: UiSessionInteractionSources | undefined): (() => void) | undefined;
};
export {};
