import { previewOnReturn, useBeside } from "@/house/list/use-beside";
import { RecordLink } from "@/lib/record-link";
import { Receipt, CreditCard, Download, ChevronLeft, ChevronRight } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { Head, PreviewRow } from "./finance-ui";
import { cn } from "@/lib/utils";

import { useState } from "react";
import { dayMonthYear, dayMonth, monthName, minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { GlyphButton } from "@/house/controls/glyph-button";
import { Button } from "@/stacks/ui/button";
import { toast } from "@/house/controls/toast";
import { type Account, type Entry, type Action, total } from "./ledger";
import { Sheet, Row } from "./parts";

export interface BillingInvoice {
  id: string;
  date: string;
  period: string;
  seats: number;
  status: "paid" | "estimate" | "retried";
  lines: readonly (Entry & { detail?: string })[];
  tax: number;
  taxLabel?: string;
  method: string;
  note?: string;
}
export interface BillingHistoryProps extends Account {
  /** Open the record from its preview title, or directly from a narrow list. */
  rowHref?: (row: BillingInvoice) => string;
  /** Let the screen name this block, keeping its totals. */
  page?: boolean;
  /** Restore the selected invoice and its six-row page. */
  filters?: { id: string };
  /** Keep the selection and page in the URL. */
  onFiltersChange?: (next: { id: string }) => void;
  invoices: readonly BillingInvoice[];
  onDownload: Action<BillingInvoice>;
}
const amount = (r: BillingInvoice) => total(r.lines) + r.tax;
export function BillingHistory({ rowHref, page, filters, onFiltersChange, invoices, onDownload, currency, ...sheet }: BillingHistoryProps) {
  const { grid, beside } = useBeside(!!rowHref && !!invoices.length);
  const { billing: b, common: c, usage: u } = words.work.money,
    { format } = minorCurrency(currency);
  const rows = [...invoices].sort((a, b) => b.date.localeCompare(a.date));
  const [ownId, setOwn] = useState(() => previewOnReturn(rows, rowHref) ?? ""),
    [downloading, wait] = useState(false);
  const id = filters?.id ?? ownId;
  const set = (id: string) => onFiltersChange ? onFiltersChange({ id }) : setOwn(id);
  const frame = page ? { ...sheet, className: cn("rounded-none bg-transparent p-0 shadow-none", sheet.className) } : sheet;
  const r = rows.find((x) => x.id === id) ?? rows.find((x) => x.status !== "estimate") ?? rows[0];
  if (!r) return <Sheet {...frame} header={page ? false : undefined}>{c.empty}</Sheet>;
  const index = rows.indexOf(r),
    start = Math.floor(index / 6) * 6,
    prev = rows[index + 1];
  const year = rows.filter((x) => x.date.slice(0, 4) === r.date.slice(0, 4)),
    paid = year.filter((x) => x.status !== "estimate");
  const max = Math.max(1, ...year.map(amount));
  return (
    <Sheet
      {...frame}
      header={
        <Head
          page={page}
          title={b.historyTitle}
          note={`${sheet.label} · ${r.date.slice(0, 4)} · ${num(paid.length)} ${b.paid} · ${num(year.length - paid.length)} ${b.estimate}`}
          icon={Receipt}
          actions={
            <div className="flex max-w-full flex-wrap items-center gap-3">
              {" "}
              <div className="text-end">
                <p className="text-xs text-ink-secondary">{b.collected}</p>
                <p className="text-2xl font-medium">{format(paid.reduce((v, x) => v + amount(x), 0))}</p>
              </div>
            </div>
          }
          className="[&>div]:max-w-full"
        />
      }
    >
      <div className="grid grid-cols-6 @lg:grid-cols-12">
        {year
          .slice()
          .reverse()
          .map((x) => (
            <button
              key={x.id}
              onClick={() => set(x.id)}
              aria-pressed={x === r}
              aria-label={`${dayMonthYear(x.date)} · ${format(amount(x))}`}
              className="group flex h-20 flex-col items-center justify-end gap-1 rounded-lg text-xs text-ink-secondary hover:bg-fill aria-pressed:text-ink"
            >
              <span
                style={{ height: `${Math.max(4, (amount(x) / max) * 60)}%` }}
                className="w-6 rounded-md bg-ink/20 group-aria-pressed:bg-ink data-[estimate=true]:border data-[estimate=true]:border-dashed data-[estimate=true]:border-ink-secondary data-[estimate=true]:bg-transparent group-aria-pressed:border-brand"
                data-estimate={x.status === "estimate"}
              />
              {monthName(x.date.slice(0, 7)).slice(0, 3)}
            </button>
          ))}
      </div>
      <div ref={grid} className="grid gap-5 @2xl:grid-cols-2">
        <div>
          {rows.slice(start, start + 6).map((x) => (
            <PreviewRow
              href={beside ? undefined : rowHref?.(x)}
              key={x.id}
              aria-pressed={x === r}
              onClick={() => set(x.id)}
              className="flex w-full items-center justify-between rounded-xl border border-transparent px-3 py-2 text-start hover:bg-fill aria-pressed:border-brand aria-pressed:bg-surface-sunken"
            >
              <span>
                <span className="text-sm font-medium text-ink">{dayMonthYear(x.date)}</span>
                <span className="block text-xs text-ink-secondary">
                  {x.id} · {num(x.seats)} {u.seats}
                </span>
              </span>
              <span className="text-end">
                {format(amount(x))}
                <div>
                  <StatusBadge progress={x.status === "estimate" ? "none" : "complete"}>{b[x.status]}</StatusBadge>
                </div>
              </span>
            </PreviewRow>
          ))}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-1 border-t border-hairline pt-3 text-xs">
            <span>
              {num(start + 1)}–{num(Math.min(start + 6, rows.length))} / {num(rows.length)}
            </span>
            <span className="flex gap-2">
              <GlyphButton label={b.later} disabled={!start} onClick={() => set(rows[start - 6].id)}>
                <ChevronLeft />
              </GlyphButton>
              <GlyphButton label={b.earlier} disabled={!rows[start + 6]} onClick={() => set(rows[start + 6].id)}>
                <ChevronRight />
              </GlyphButton>
            </span>{" "}
          </div>
        </div>
        {beside && <div aria-live="polite" className="flex flex-col gap-3 rounded-xl bg-surface-sunken p-4">
          <Row
            label={
              <strong className="text-heading font-medium text-ink">
                <Receipt className="mr-1 inline size-5" />
                {rowHref ? <RecordLink to={rowHref(r)} className="hover:underline">{r.id}</RecordLink> : r.id}
              </strong>
            }
            detail={r.period}
          >
            <StatusBadge progress={r.status === "estimate" ? "none" : "complete"}>
              {b[r.status]} · {dayMonth(r.date)}
            </StatusBadge>
          </Row>
          {r.lines.map((x) => (
            <Row key={x.id} label={x.label} detail={x.detail}>
              {format(x.amount)}
            </Row>
          ))}
          <div className="border-y border-hairline py-1">
            <Row label={b.subtotal}>{format(total(r.lines))}</Row>
            <Row label={r.taxLabel ?? b.tax}>{format(r.tax)}</Row>
          </div>
          <Row label={c.total}>
            <span className="text-figure font-medium">{format(amount(r))}</span>
          </Row>
          <p>
            <CreditCard className="mr-2 inline size-4" />
            {r.method}
          </p>
          {prev && (
            <p className="text-xs text-ink-secondary">
              {b.prior}: {amount(r) > amount(prev) ? "+" : ""}
              {format(amount(r) - amount(prev))} · {r.note}
            </p>
          )}
          {r.status !== "estimate" && (
            <div className="mt-auto self-end">
              <Button
                leadingIcon={<Download />}
                disabled={downloading}
                onClick={async () => {
                  wait(true);
                  try {
                    await onDownload(r);
                  } catch {
                    toast.error(words.confirm.failed);
                  } finally {
                    wait(false);
                  }
                }}
              >
                {b.download}
              </Button>
            </div>
          )}
        </div>}
      </div>
    </Sheet>
  );
}
