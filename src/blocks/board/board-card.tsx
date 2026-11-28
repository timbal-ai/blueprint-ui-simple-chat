import type { ReactNode } from "react";

export interface BoardCardProps {
  /** What the card is. Two lines at most. */
  title: string;
  /** A quiet line under the title: a reference, a customer, a due date. */
  meta?: ReactNode;
  /** Bottom left: a `Badge`, a priority. */
  footer?: ReactNode;
  /** Bottom right: who has it, as an `Avatar`. */
  trailing?: ReactNode;
}

/**
 * What a `Board` card shows by default: a title, a quiet line, and a bottom
 * row with a label on the left and a person on the right. The board draws the
 * card's frame; this is only its content.
 *
 * @example
 * <BoardCard title={deal.name} meta={deal.company} footer={<Badge>{deal.stage}</Badge>} trailing={<Avatar name={deal.owner} size="xs" />} />
 */
export function BoardCard({ title, meta, footer, trailing }: BoardCardProps) {
  return (
    <div className="flex flex-col gap-1">
      <p className="line-clamp-2 text-sm font-medium text-pretty text-ink">{title}</p>
      {meta ? <p className="truncate text-sm text-ink-tertiary">{meta}</p> : null}
      {footer || trailing ? (
        <div className="flex min-h-5 items-center justify-between gap-2 pt-1">
          <span className="flex min-w-0 items-center gap-1.5">{footer}</span>
          {trailing ? <span className="flex shrink-0">{trailing}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
