import { num } from "@/house/format";
import { pageLinks } from "@/house/controls/data-table-model";
import { ChevronLeft, ChevronRight } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { IconButton } from "@/stacks/ui/icon-button";
import { Tooltip } from "@/stacks/ui/tooltip";

/**
 * Where a table says how many rows it has and which it shows, with previous
 * and next. The one place the count lives.
 *
 * `floating` is the capsule over the bottom left of a list screen's table,
 * "‹ 1-25 ›", over the fade where the rows end, on the same foot as the
 * copilot's pill (`TablePanel` places it). How many there are, the noun and the
 * total before the filters are in its tooltip and said to a screen reader. Without it,
 * a plain foot under a small table: "1–25 of 42 invoices · 499 in total".
 */
export function TablePager({
  page,
  pageSize,
  count,
  total,
  noun,
  onPage,
  floating = false,
  numbered = false,
  className,
}: {
  /** 1-based. */
  page: number;
  pageSize: number;
  /** The rows the table shows after its filters. */
  count: number;
  /** The rows before any filter, when it differs from `count`. */
  total?: number;
  /** The rows' name, in plural and (for one) singular: "invoices". */
  noun: string;
  onPage: (page: number) => void;
  floating?: boolean;
  numbered?: boolean;
  className?: string;
}) {
  const pages = Math.max(1, Math.ceil(count / pageSize));
  const from = count ? (page - 1) * pageSize + 1 : 0;
  const to = Math.min(count, page * pageSize);
  const full = count ? words.table.range(num(from), num(to), num(count)) : num(0);
  const range = pages > 1 ? full : num(count);
  const outOf = total !== undefined && total !== count ? words.table.inTotal(num(total)) : null;

  const buttons = (
    <>
      <IconButton size="xs" aria-label={words.table.previous} disabled={page <= 1} onClick={() => onPage(page - 1)}>
        <ChevronLeft aria-hidden />
      </IconButton>
      {numbered && (
        <span className="hidden items-center gap-1 @xl/pager:flex">
          {pageLinks(page, pages).map((n, i) => n === null ? (
            <span key={`gap-${i}`} className="px-1" aria-hidden>…</span>
          ) : (
            <button key={n} type="button" aria-current={page === n ? "page" : undefined}
              className="size-8 rounded-full text-body tabular-nums text-ink-secondary hover:bg-fill aria-[current=page]:bg-surface-sunken aria-[current=page]:font-medium aria-[current=page]:text-ink"
              onClick={() => onPage(n)}>{num(n)}</button>
          ))}
        </span>
      )}
      <IconButton size="xs" aria-label={words.table.next} disabled={page >= pages} onClick={() => onPage(page + 1)}>
        <ChevronRight aria-hidden />
      </IconButton>
    </>
  );

  if (floating) {
    const detail = `${num(count)} ${noun}${outOf ? ` · ${outOf}` : ""}`;
    return (
      <nav aria-label={words.table.pagesOf(noun)} className={cn("table-pager pointer-events-auto", className)}>
        <button type="button" aria-label={words.table.previous} disabled={page <= 1} onClick={() => onPage(page - 1)} className="table-pager-step">
          <ChevronLeft aria-hidden className="size-3.5" />
        </button>
        <Tooltip content={detail} className="min-w-0">
          <span aria-live="polite" className="table-pager-range">
            {count ? `${num(from)}-${num(to)}` : num(0)}
            <span className="sr-only"> · {detail}</span>
          </span>
        </Tooltip>
        <button type="button" aria-label={words.table.next} disabled={page >= pages} onClick={() => onPage(page + 1)} className="table-pager-step">
          <ChevronRight aria-hidden className="size-3.5" />
        </button>
      </nav>
    );
  }

  return (
    <nav aria-label={words.table.pagesOf(noun)} className={cn("flex min-h-10 items-center justify-between gap-2 px-4 py-1 text-xs text-ink-tertiary", numbered && "@container/pager max-sm:[&_button]:size-11!", className)}>
      <p aria-live="polite" className="min-w-0 truncate tabular-nums">
        {range} {noun}
        {outOf ? ` · ${outOf}` : ""}
      </p>
      {pages > 1 ? <div className="flex shrink-0 items-center gap-0.5">{buttons}</div> : null}
    </nav>
  );
}
