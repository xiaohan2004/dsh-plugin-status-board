/**
 * The floating board's inline question card (L2).
 *
 * Scope is deliberately narrow: the card answers questions whose projection
 * state is `continued` through `remote.userQuestions.answer`. A question whose
 * foreground wait is still `open` is owned by the shipped user-questions card
 * (its claim + waterfall), so this card shows the question read-only and offers
 * "open session" instead of duplicating that state machine.
 *
 * All questions of one `ask_user_question` call are rendered together and
 * submitted as one batch, because the Host accepts exactly one answer per
 * question of the call.
 * @module dsh-plugin-status-board/client/QuestionCard
 */
import { type ReactElement } from 'react';
import type { AnswerBatch, BoardEntry } from '../shared/types.ts';
import type { Translate } from '../shared/i18n.ts';
/** Submit one answer batch to the Host; rejects with a user-facing message. */
export type AnswerQuestion = (sessionId: string, callId: string, answer: AnswerBatch) => Promise<void>;
/**
 * The inline card for one decision row.
 *
 * @param props - the row, its active calls, and the answer/navigation seams.
 */
export declare function QuestionCard({ entry, translate, onOpenSession, answerQuestion, }: {
    readonly entry: BoardEntry;
    readonly translate: Translate;
    readonly onOpenSession: ((sessionId: string) => void) | undefined;
    readonly answerQuestion: AnswerQuestion | undefined;
}): ReactElement | null;
