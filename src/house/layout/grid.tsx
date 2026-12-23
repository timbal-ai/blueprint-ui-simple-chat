import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const SPAN = {
  3: "@3xl/page:col-span-3",
  4: "@3xl/page:col-span-4",
  5: "@3xl/page:col-span-5",
  6: "@3xl/page:col-span-6",
  7: "@3xl/page:col-span-7",
  8: "@3xl/page:col-span-8",
  9: "@3xl/page:col-span-9",
  12: "@3xl/page:col-span-12",
} as const;

export type CellSpan = keyof typeof SPAN;

/**
 * A row of cards on the page's twelve columns. Everything in a row shares its
 * top and its bottom: the row stretches its cells and each cell stretches the
 * card inside it, so no card ends above its neighbour. Rows on one page use
 * the same twelve columns, so an edge in one row meets an edge in the next.
 * The row answers to the page column, not the window: below 768 px of page
 * (a phone, or a laptop with the copilot docked) the cells stack.
 *
 *   <Row>
 *     <Cell span={8}><Panel …/></Cell>
 *     <Cell span={4}><Panel …/></Cell>
 *   </Row>
 */
export function Row({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-1 gap-4 @3xl/page:grid-cols-12", className)}>{children}</div>;
}

/**
 * One cell of a `Row`. A single card fills it; several stack in it and the
 * last one grows, so two columns of different length still end on one line.
 * A record's own page is read, not compared: its main cell takes
 * `className="*:last:flex-none"` and each card is as tall as what it says.
 */
export function Cell({ span, children, className }: { span: CellSpan; children: ReactNode; className?: string }) {
  return <div className={cn("flex min-w-0 flex-col gap-4 *:max-w-none! *:last:flex-1", SPAN[span], className)}>{children}</div>;
}
