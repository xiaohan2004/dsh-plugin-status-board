/** Publish whether the latest turn stopped and still needs a human to resume it. */
export declare const STATUS_BOARD_TURN_ATTENTION = "statusBoardTurnAttention";
export declare const STATUS_BOARD_TURN_COMPLETION = "statusBoardTurnCompletion";
/** The DSH session event fields used by this projection. */
export interface TurnAttentionEvent {
    readonly type: string;
    readonly seq?: number;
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
/** Keep the committed end sequence so consecutive successful turns are distinct. */
export declare function foldTurnCompletion(state: number | null, event: TurnAttentionEvent): number | null;
export declare function foldTurnAttention(state: boolean, event: TurnAttentionEvent): boolean;
