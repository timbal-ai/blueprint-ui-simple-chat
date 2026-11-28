import type { BoardMove } from "@/blocks/board/board";

/**
 * What a page does with `onMove` when its cards are in state: take the card
 * out and put it at its new place among its new column's cards.
 * `withColumn` returns the card as it is in that column.
 *
 * @example
 * onMove={(move) => setDeals((deals) => moveCard(deals, move, (deal) => deal.id, (deal) => deal.stage, (deal, stage) => ({ ...deal, stage })))}
 */
export function moveCard<Card>(
  cards: Card[],
  move: BoardMove,
  getCardId: (card: Card) => string,
  getColumnId: (card: Card) => string,
  withColumn: (card: Card, columnId: string) => Card,
): Card[] {
  const moving = cards.find((card) => getCardId(card) === move.cardId);
  if (!moving) return cards;
  const rest = cards.filter((card) => card !== moving);
  const before = rest.filter((card) => getColumnId(card) === move.toColumnId)[move.toIndex];
  const at = before ? rest.indexOf(before) : rest.length;
  return [...rest.slice(0, at), withColumn(moving, move.toColumnId), ...rest.slice(at)];
}
