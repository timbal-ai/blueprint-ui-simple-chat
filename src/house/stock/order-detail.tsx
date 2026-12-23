import { StatusBadge } from "@/house/state/status-badge";
import { Box, ChevronDown, ChevronUp, CopySheets, CreditCard, MessageSquare, MoreHorizontal, Truck } from "@/house/icons";
import { BlockHeader } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";

import { DropdownMenu } from "@/house/controls/dropdown-menu";
import { ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { Avatar } from "@/stacks/ui/avatar";
import { useEffect, useState } from "react";
import { dateTime, num, dayMonth, today } from "@/house/format";
import { words } from "@/house/locale";
import { toast } from "@/house/controls/toast";
import { RouteMap } from "@/house/figures/route-map";
import { RecordPage } from "@/house/record/record-page";
import { Button } from "@/stacks/ui/button";
import { Totals } from "./product-catalog";
import { PurchaseLines } from "./orders-workspace";
import { holdState, balance, type Purchase } from "./orders";
import { Fact, Line, Sheet, type Commit } from "./fields";

export interface OrderDetailProps {
  /** Pass the routed order as the first row. The page names it and owns previous/next. */
  page?: boolean;
  rows: readonly Purchase[];
  currency?: string;
  onPrint: Commit<Purchase>;
  onChange: Commit<{
    id: string;
    action: "gift" | "hold" | "label" | "ship" | "email" | "refund";
    active: boolean;
    holdUntil?: string;
  }>;
}
const { orders: t, common, checkout } = words.work.stock;
function Copy({ text }: { text: string }) {
  return (
    <GlyphButton
      variant="ghost"
      size="sm"
      label={`${t.copy} · ${text}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          toast.success(t.copied);
        } catch {
          toast.error(words.confirm.failed);
        }
      }}
    >
      <CopySheets aria-hidden className="size-4" />
    </GlyphButton>
  );
}
export function OrderDetail({ page, rows, currency, onChange, onPrint }: OrderDetailProps) {
  const [id, set] = useState(rows[0]?.id);
  const [confirm, ask] = useState<"email" | "refund" | "ship">();
  const [busy, lock] = useState(false);
  const index = page ? 0 : Math.max(
    0,
    rows.findIndex((r) => r.id === id),
  );
  const row = rows[index];
  const [day, setDay] = useState(() => today());
  useEffect(() => {
    if (!row?.note?.holdUntil) return;
    const refresh = () => setDay(today());
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [row?.note?.holdUntil]);
  if (!row) return <p>{common.empty}</p>;
  const note = row.note;
  const { blocked, until, expired } = holdState(row, day);
  const pause = until ? `${t.until} ${dayMonth(until)}` : t.hold;
  const held = until ? `${t.heldUntil} ${dayMonth(until)}` : t.paused;
  const phrase = until ? note?.holdWords || dayMonth(until) : "";
  const start = phrase && note ? note.text.indexOf(phrase) : -1;
  const ready = row.stage < 2 && !row.refunded;
  const status = (
    <StatusBadge
      tone={blocked ? "warning" : "neutral"}
      progress={row.refunded || row.stage === 4 ? "complete" : "partial"}
    >
      {row.refunded ? t.refunded : blocked ? held : [t.queue, t.packed, t.sent, t.final, t.done][row.stage]}
    </StatusBadge>
  );
  async function adjust(action: "hold" | "gift" | "label", active: boolean, undo = false) {
    lock(true);
    try {
      await onChange({ id: row.id, action, active, ...(action === "hold" && active && until ? { holdUntil: until } : {}) });
      if (!undo)
        toast(action === "hold" ? (active ? held : t.release) : t[action], {
          action: { label: common.undo, onClick: () => void adjust(action, !active, true) },
        });
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      lock(false);
    }
  }
  return (
    <div className="@container text-body wrap-anywhere max-sm:[&_button]:min-h-11!">
      <RecordPage
        headingAs="h2"
        className="gap-4! [&>[data-area=main]]:gap-4! @4xl/page:[&>header]:col-span-full! @4xl/page:[&>aside]:row-start-2!"
        title={page ? (
          <div className="flex flex-wrap items-center gap-2 text-ink-secondary">
            {status}
            {dateTime(row.placed)} · {row.channel}
          </div>
        ) : (
          <BlockHeader
            className="[&>div:last-child]:ml-auto"
            mark={<Box />}
            title={`${t.order} ${row.id}`}
            line={`${dateTime(row.placed)} · ${row.channel}`}
            state={status}
            aside={
              <div className="ml-auto flex items-center gap-2">
                <span className="text-xs text-ink-secondary" aria-live="polite">
                  {num(index + 1)} {words.work.stock.tools.of} {num(rows.length)}
                </span>
                <GlyphButton variant="outline" label={t.previous} disabled={!index} onClick={() => set(rows[index - 1].id)}>
                  <ChevronUp />
                </GlyphButton>
                <GlyphButton
                  variant="outline"
                  label={t.next}
                  disabled={index === rows.length - 1}
                  onClick={() => set(rows[index + 1].id)}
                >
                  <ChevronDown />
                </GlyphButton>
              </div>
            }
          />
        )}
        aside={
          <div className="space-y-4">
            <div className="space-y-3 rounded-2xl border border-hairline bg-card p-4">
              <h3 className="flex items-center justify-between gap-2 text-heading font-medium">
                {words.parts.commerce.checkout.payment}
                <StatusBadge progress="complete">{row.refunded ? t.refunded : words.work.stock.shop.paid}</StatusBadge>
              </h3>
              <Totals value={balance(row)} currency={currency} />
              <p className="flex items-center gap-2 rounded-xl bg-surface-sunken p-2 text-xs text-ink-secondary">
                <CreditCard aria-hidden />
                {row.payment} · {dateTime(row.placed)}
              </p>
            </div>
            <div className="space-y-3 rounded-2xl border border-hairline bg-card p-4">
              <h3 className="text-heading font-medium">{t.details}</h3>
              <div className="divide-y divide-hairline [&>div]:py-3 [&>div:last-child]:pb-0">
                <Fact name={t.order}>
                  {row.id} <Copy text={row.id} />
                </Fact>
                <Fact name={t.origin}>{row.origin}</Fact>
                <Fact name={t.service}>{row.service}</Fact>
              </div>
            </div>
            <div className="space-y-3 rounded-2xl border border-hairline bg-card p-4">
              <h3 className="text-heading font-medium">{t.history}</h3>
              {row.events.map((e) => {
                const Mark = { order: Box, payment: CreditCard, note: MessageSquare, delivery: Truck }[e.kind ?? "order"];
                return (
                  <div key={e.id} className="flex items-start gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-sunken">
                      <Mark aria-hidden className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium">{e.title}</p>
                      <p className="text-xs text-ink-secondary">
                        {e.time}
                        {e.location && ` · ${e.location}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        }
      >
        <div className="@container">
          <div className="relative isolate overflow-hidden rounded-2xl border border-hairline bg-card">
            <div className="relative z-10 w-2/3 space-y-3 bg-linear-to-r from-card from-80% to-transparent p-4 pr-10 @lg:w-3/5 @lg:from-70% @lg:p-5 @lg:pr-24">
              <p className="text-ink-secondary">{t.address}</p>
              <p className="text-heading font-medium">{row.customer}</p>
              <p>
                {row.address} <Copy text={row.address} />
              </p>
              <p className="text-xs text-ink-secondary">
                {row.carrier} · {row.service}
              </p>
              {ready && (
                <Button
                  variant="outline"
                  aria-pressed={!!row.labelReady}
                  disabled={busy || !!blocked}
                  onClick={() => void adjust("label", !row.labelReady)}
                >
                  {row.labelReady ? common.undo : t.label}
                </Button>
              )}
            </div>
            {row.map && (
              <RouteMap {...row.map} destination className="absolute! inset-0 h-full min-h-0 rounded-none shadow-none" />
            )}
          </div>
        </div>
        {note && (
          <Sheet
            label={t.note}
            mark={<Avatar size="sm" name={row.customer} />}
            detail={dateTime(row.placed)}
            className="max-w-none rounded-2xl border border-hairline shadow-none"
          >
            <div className="space-y-3 p-4">
              <p className="text-sm">
                {start < 0 ? (
                  note.text
                ) : (
                  <>
                    {note.text.slice(0, start)}
                    <mark className="rounded bg-fill px-1 font-medium text-ink">{phrase}</mark>
                    {note.text.slice(start + phrase.length)}
                  </>
                )}
              </p>
              {ready && !expired && (
                <Button
                  variant="outline"
                  disabled={busy}
                  aria-pressed={note.action === "hold" ? blocked : note.active}
                  onClick={() => void adjust(note.action, note.action === "hold" ? !blocked : !note.active)}
                >
                  {note.action === "hold" ? (blocked ? t.release : pause) : note.active ? common.undo : t.gift}
                </Button>
              )}
            </div>
          </Sheet>
        )}
        <Sheet
          label={checkout.item}
          className="max-w-none rounded-2xl border border-hairline shadow-none"
          detail={num(row.items.reduce((n, i) => n + i.quantity, 0))}
        >
          <div className="px-4">
            <PurchaseLines row={row} currency={currency} />
          </div>
          <Line>
            <span className="min-w-28 flex-1 text-ink-secondary">
              {row.origin} · {blocked ? held : row.eta}
            </span>
            <div className="ml-auto flex items-center gap-px">
              {ready && (
                <Button
                  size="sm"
                  leadingIcon={<Truck />}
                  className="rounded-r-none!"
                  disabled={busy || !!blocked || !balance(row).valid}
                  onClick={() => ask("ship")}
                >
                  {t.ship}
                </Button>
              )}
              <DropdownMenu
                trigger={<MoreHorizontal aria-hidden />}
                glyphLabel={t.more}
                triggerClassName={ready ? "rounded-l-none! size-8!" : undefined}
                align="end"
                groups={[
                  {
                    items: [
                      {
                        id: "slip",
                        label: t.slip,
                        onSelect: async () => {
                          try {
                            await onPrint(row);
                          } catch {
                            toast.error(words.confirm.failed);
                          }
                        },
                      },
                      {
                        id: "email",
                        label: t.email,
                        disabled: !ready || !row.labelReady || !!blocked || busy,
                        description: row.labelReady ? undefined : t.label,
                        onSelect: () => ask("email"),
                      },
                      {
                        id: "hold",
                        label: blocked ? t.release : pause,
                        disabled: !ready || busy || expired,
                        onSelect: () => void adjust("hold", !blocked),
                      },
                    ],
                  },
                  {
                    items: [
                      {
                        id: "refund",
                        label: t.refund,
                        destructive: true,
                        disabled: !ready || busy,
                        onSelect: () => ask("refund"),
                      },
                    ],
                  },
                ]}
              />
            </div>
            {confirm && (
              <ConfirmDialog
                key={row.id}
                open
                onClose={() => ask(undefined)}
                act={t[confirm]}
                title={`${t[confirm]} · ${row.id}`}
                description={row.customer}
                disabled={
                  !ready ||
                  busy ||
                  (confirm === "ship" && (!!blocked || !balance(row).valid)) ||
                  (confirm === "email" && (!row.labelReady || !!blocked))
                }
                danger={confirm === "refund"}
                onConfirm={() => onChange({ id: row.id, action: confirm, active: true })}
              />
            )}
          </Line>
        </Sheet>
      </RecordPage>
    </div>
  );
}
