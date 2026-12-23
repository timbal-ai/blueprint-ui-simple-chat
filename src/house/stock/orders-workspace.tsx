import type { ListAddress } from "@/house/list/use-table-address";
import { matchesWords } from "@/house/list/table-filter";
import { previewOnReturn, useBeside } from "@/house/list/use-beside";
import { RecordLink } from "@/lib/record-link";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { SideScroll } from "@/house/layout/side-scroll";
import { StatusBadge } from "@/house/state/status-badge";
import { ArrowDownRight, ArrowUpRight } from "@/house/icons";
import { useId, useState } from "react";
import { dateTime, dayMonth, minorCurrency, num, pct } from "@/house/format";
import { words } from "@/house/locale";
import { ChartWash } from "@/house/charts/chart-fill";
import { TablePanel, type BulkAction } from "@/house/list/table-panel";
import { OrderTracker } from "@/house/record/order-tracker";
import { BlockHeader } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";
import { Printer, Box } from "@/house/icons";
import { Avatar } from "@/stacks/ui/avatar";
import { toast } from "@/house/controls/toast";
import { Totals } from "./product-catalog";
import { balance, queue, runningTotals, type Purchase } from "./orders";
import { Sheet, type Commit } from "./fields";

/** The change against the period before; a dash when there was nothing to compare with. */
function Change({ ratio }: { ratio?: number }) {
  if (ratio === undefined) return "—";
  const Arrow = ratio < 0 ? ArrowDownRight : ArrowUpRight;
  return (
    <span className="inline-flex items-center font-medium" data-tone={toneOf(ratio)}>
      {ratio !== 0 && <Arrow aria-hidden className="size-4 text-tone-mark" />}
      <span className="text-tone-fg">{pct(ratio)}</span>
    </span>
  );
}

function toneOf(ratio: number) {
  if (ratio === 0) return "neutral";
  return ratio < 0 ? "danger" : "success";
}

const { orders: t, common, shop } = words.work.stock;
const stages = [t.placed, t.packed, t.route, t.final, t.done];
function SalesTrace({ values }: { values: number[] }) {
  const id = useId();
  if (values.length < 2) return null;
  const high = Math.max(1, ...values);
  const path = values.map((n, i) => `${i ? "L" : "M"}${(i * 300) / (values.length - 1)} ${44 - (n / high) * 38}`).join(" ");
  return (
    <svg viewBox="0 0 300 48" className="w-full overflow-visible text-brand" aria-hidden>
      <defs>
        <ChartWash id={id} color="currentColor" />
      </defs>
      <path d={`${path} L300 48 H0 Z`} fill={`url(#${id})`} />
      <path d={path} stroke="currentColor" fill="none" strokeWidth="1.5" />
      <circle cx="300" cy={44 - (values[values.length - 1] / high) * 38} r="3" className="fill-card" stroke="currentColor" />
    </svg>
  );
}
function dispatchView(address?: ListAddress, tracking = false) {
  const view = address?.viewId;
  return view && ["all", "queue", "sent", "done"].includes(view) ? view : tracking ? "sent" : "all";
}
const orderText = (r: Purchase) => [r.id, r.customer, r.tracking, r.carrier].join(" ");

export interface DispatchRoutes {
  /** Link to the order from the preview, or from each row when stacked. */
  rowHref?: (row: Purchase) => string;
  /** Keep the queue view, search, order and page in the URL. */
  address?: ListAddress;
  /** The screen supplies the title. */
  page?: boolean;
}
export function DispatchQueue({
  rowHref,
  address,
  rows,
  tracking,
  actions,
  selected,
  onPick,
  currency,
}: DispatchRoutes & {
  rows: readonly Purchase[];
  tracking?: boolean;
  actions?: BulkAction<Purchase>[];
  selected?: string;
  onPick: (id: string) => void;
  currency?: string;
}) {
  const [ownView, setView] = useState(tracking ? "sent" : "all");
  const view = address ? dispatchView(address, tracking) : ownView;
  const { format } = minorCurrency(currency);
  return (
    <div className="min-w-0 space-y-2">
      <SideScroll className="p-1">
        <SegmentedControl
          size="sm"
          className="min-w-max"
          aria-label={t.status}
          options={[
            { value: "all", label: shop.all },
            { value: "queue", label: t.toShip },
            { value: "sent", label: t.shipped },
            { value: "done", label: t.done },
          ]}
          value={view}
          onValueChange={(id) => {
            (address?.onViewChange ?? setView)(id);
            const first = rows.find((r) => id === "all" || queue(r.stage) === id);
            onPick(first?.id ?? "");
          }}
        />
      </SideScroll>
      <TablePanel<Purchase>
        {...address}
        rowHref={rowHref}
        key={view}
        id={tracking ? "parcels" : "purchases"}
        title={t.order}
        rows={rows.filter((r) => view === "all" || queue(r.stage) === view)}
        pageSize={5}
        openId={selected}
        onOpen={(r) => onPick(r.id)}
        getRowId={(r) => r.id}
        search={{ text: orderText }}
        selection={actions ? { actions } : undefined}
        columns={[
          {
            id: "id",
            header: t.order,
            sortValue: (r) => r.id,
            cell: (r) => (
              <div className="whitespace-nowrap">
                <span className={r.id === selected ? "text-sm font-medium text-brand" : "text-sm font-medium text-ink"}>
                  {r.id}
                </span>
                <p className="text-xs text-ink-secondary">{tracking ? r.customer : dateTime(r.placed)}</p>
              </div>
            ),
          },
          {
            id: "name",
            header: tracking ? t.carrier : t.customer,
            priority: 2,
            cell: (r) =>
              tracking ? (
                r.carrier
              ) : (
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <Avatar name={r.customer} size="xs" />
                  {r.customer}
                </span>
              ),
          },
          {
            id: "status",
            header: t.status,
            priority: 1,
            cell: (r) => <span className="whitespace-nowrap">{r.stage === 0 ? t.queue : stages[r.stage]}</span>,
          },
          {
            id: "amount",
            header: tracking ? t.when : common.total,
            priority: 1,
            numeric: true,
            sortValue: (r) => (tracking ? r.eta : balance(r).total),
            cell: (r) => (tracking ? r.eta : format(balance(r).total)),
          },
        ]}
      />
    </div>
  );
}
export function ParcelProgress({ row, receipt, currency }: { row: Purchase; receipt?: boolean; currency?: string }) {
  return (
    <OrderTracker
      key={row.id}
      label={`${row.id} · ${words.work.stock.checkout.item}: ${num(row.items.reduce((sum, i) => sum + i.quantity, 0))}`}
      eta={receipt ? minorCurrency(currency).format(balance(row).total) : row.eta}
      step={receipt ? (row.stage === 4 ? 2 : row.stage >= 2 ? 1 : 0) : row.stage}
      steps={(receipt ? [t.placed, t.sent, t.done] : [...stages.slice(0, 4), words.work.stock.tools.complete]).map(
        (label, i) => ({ id: String(i), label, time: i === 0 ? dayMonth(row.placed) : undefined }),
      )}
      events={receipt ? undefined : row.events}
      carrier={receipt ? undefined : { name: row.carrier, tracking: row.tracking }}
      className={
        receipt ? "rounded-none p-0 shadow-none" : "px-3 max-sm:[&_button]:min-h-11 [&_.tracking-milestones]:wrap-anywhere"
      }
    />
  );
}
export function PurchaseLines({ row, currency }: { row: Purchase; currency?: string }) {
  const { format } = minorCurrency(currency);
  return (
    <ul className="divide-y divide-hairline">
      {row.items.map((i) => (
        <li key={i.id} className="flex items-center gap-3 py-3">
          {i.image && <div className="size-11 shrink-0 overflow-hidden rounded-lg">{i.image}</div>}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{i.label}</p>
            <p className="text-xs text-ink-secondary">{i.detail}</p>
          </div>
          <div className="text-right">
            {format(i.price * i.quantity)}
            <p className="text-xs text-ink-secondary">
              {num(i.quantity)} × {format(i.price)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
export interface OrdersWorkspaceProps extends DispatchRoutes {
  rows: readonly Purchase[];
  days: string[];
  prior: { orders: number; revenue: number };
  currency?: string;
  actions: BulkAction<Purchase>[];
  onPrint: Commit<Purchase>;
}
export function OrdersWorkspace({ page, address, rowHref, rows, days, prior, currency, actions, onPrint }: OrdersWorkspaceProps) {
  const { grid, beside } = useBeside(!!rowHref);
  const [id, pick] = useState(() => previewOnReturn(rows, rowHref) ?? rows[0]?.id);
  const view = dispatchView(address);
  const visible = address ? rows.filter((r) => (view === "all" || queue(r.stage) === view) && matchesWords(orderText(r), address.query)) : rows;
  const row = !beside || (!address && id === "") ? undefined : (visible.find((r) => r.id === id) ?? visible[0]);
  const series = runningTotals(rows, days);
  return (
    <div className="@container space-y-5 text-body">
      {!page && <BlockHeader
        mark={<Box />}
        title={t.workspace}
        line={days.length ? `${dayMonth(days[0])} – ${dayMonth(days[days.length - 1])}` : undefined}
      />}
      <div ref={grid} className={rowHref ? "grid items-start gap-4 @4xl:grid-cols-3" : "grid gap-4"}>
        <div className={rowHref ? "min-w-0 space-y-4 @4xl:col-span-2" : "min-w-0 space-y-4"}>
          <div className="grid gap-4 @md:grid-cols-2">
            {(["orders", "revenue"] as const).map((key) => {
              const value = series.at(-1)?.[key] ?? 0;
              return (
                <div key={key} className="min-w-0 rounded-(--r-card) bg-card p-5 shadow-(--shadow-surface)">
                  <p className="text-ink-secondary">{key === "orders" ? t.weekly : t.sales}</p>
                  <p
                    className={
                      key === "revenue" ? "text-2xl font-medium tabular-nums" : "text-figure font-medium tabular-nums"
                    }
                  >
                    {key === "orders" ? num(value) : minorCurrency(currency).format(value)}
                  </p>
                  <p className="mb-5 text-xs text-ink-secondary">
                    <Change ratio={prior[key] ? value / prior[key] - 1 : undefined} />{" "}
                    {t.prior}
                  </p>
                  <SalesTrace values={series.map((s) => s[key])} />
                </div>
              );
            })}
          </div>
          <DispatchQueue address={address} rowHref={beside ? undefined : rowHref} rows={rows} selected={row?.id} onPick={pick} actions={actions} currency={currency} />
        </div>
        {row && (
          <Sheet
            label={t.receipt}
            detail={
              <span className="flex items-center gap-2 text-xs text-ink-secondary">
                {dateTime(row.placed)}
                <StatusBadge progress="complete">{shop.paid}</StatusBadge>
                <GlyphButton
                  label={t.print}
                  onClick={async () => {
                    try {
                      await onPrint(row);
                    } catch {
                      toast.error(words.confirm.failed);
                    }
                  }}
                >
                  <Printer />
                </GlyphButton>
              </span>
            }
            className="max-w-none"
          >
            <div className="p-4">
              <ParcelProgress receipt row={row} currency={currency} />
            </div>
            <div className="space-y-2 p-4">
              <p className="flex justify-between gap-2">
                <span className="text-ink-secondary">{t.order}</span>
                {rowHref ? <RecordLink className="hover:underline" to={rowHref(row)}>{row.id}</RecordLink> : row.id}
              </p>
              <p className="flex justify-between gap-2">
                <span className="text-ink-secondary">{words.parts.commerce.checkout.payment}</span>
                {row.payment}
              </p>
              <p className="text-right">
                <span className="text-sm font-medium">{row.customer}</span>
                <br />
                <span className="text-ink-secondary">{row.address}</span>
              </p>
            </div>
            <div className="px-4">
              <PurchaseLines row={row} currency={currency} />
            </div>
            <div className="space-y-4 p-4">
              <Totals value={balance(row)} currency={currency} />
            </div>
          </Sheet>
        )}
      </div>
    </div>
  );
}
