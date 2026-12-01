/** Publish whether the latest turn stopped and still needs a human to resume it. */
export declare const STATUS_BOARD_TURN_ATTENTION = "statusBoardTurnAttention";
/** The DSH session event fields used by this projection. */
export interface TurnAttentionEvent {
    readonly type: string;
    readonly data?: {
        readonly inherited?: boolean;
        readonly reason?: {
            readonly kind: string;
            readonly reason?: {
                readonly kind: string;
                readonly reason?: string;
            };
        };
    };
}
export declare function foldTurnAttention(state: boolean, event: TurnAttentionEvent): boolean;
