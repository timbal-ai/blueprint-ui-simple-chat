import type { ReactNode } from "react";

import { PageFill } from "@/shell/page-body";

export interface BoardScreenProps {
  /** Above the board: filters, who, the button that adds a card. */
  toolbar?: ReactNode;
  /** The board. It gets all the height that is left and scrolls inside itself. */
  children: ReactNode;
}

/**
 * Move work through stages. The board fills the sheet under a single toolbar
 * row; columns scroll on their own and the page never does.
 *
 * @example
 * <BoardScreen toolbar={<FilterBar … />}>
 *   <Board … />
 * </BoardScreen>
 */
export function BoardScreen({ toolbar, children }: BoardScreenProps) {
  return (
    <PageFill>
      {toolbar}
      {children}
    </PageFill>
  );
}
