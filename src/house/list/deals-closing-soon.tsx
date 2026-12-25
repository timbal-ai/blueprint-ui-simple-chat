import { GlyphButton } from "@/house/controls/glyph-button";
import { useState } from "react";
import { TablePanel } from "./table-panel";
import type { ListAddress } from "./use-table-address";
import { StatusBadge } from "@/house/state/status-badge";
import { type SalesDeal, closingRows, dealTotal } from "./sales-model";
import { PeoplePanel, Person, CountTabs } from "./people-parts";
import { words } from "@/house/locale";
import { dayMonth, monthName, num } from "@/house/format";
import {
  ActivityTimeline,
  type ActivityEvent,
} from "@/house/record/activity-timeline";

import { Check } from "@/house/icons";
import { useAction } from "@/house/assistant/actions";
import { useMediaQuery } from "@/lib/use-media-query";
export type { SalesDeal } from "./sales-model";
export interface DealsClosingSoonProps {
  deals: readonly SalesDeal[];
  /** The team's last notes, beside the list. */
  activity?: ActivityEvent[];
  currency?: string;
  /** Mark it won from the row, with Undo. */
  onWon?: (deal: SalesDeal, won: boolean) => void | Promise<void>;
  /** Each deal's own page. */
  rowHref?: (deal: SalesDeal) => string;
  /** The search, filters, order and page in the URL (`useTableAddress`). */
  address?: ListAddress;
  /** The list is the screen: the page's header names it. */
  page?: boolean;
}
export function DealsClosingSoon({
  deals,
  activity,
  currency,
  onWon,
  rowHref,
  address,
  page,
}: DealsClosingSoonProps) {
  const w = words.work.people,
    [filter, setFilter] = useState(""),
    { busy, run } = useAction();
  const all = closingRows(deals, ""),
    months = [...new Set(all.map((d) => d.close!.slice(0, 7)))],
    month = months.includes(filter) ? filter : "";
  const rows = closingRows(all, month);
  const narrow = useMediaQuery("(max-width: 767px)");
  const filters = (
    <CountTabs
      value={month}
      change={setFilter}
      items={["", ...months].map((id) => ({
        id,
        label: id ? monthName(id) : w.all,
        count: closingRows(all, id).length,
      }))}
    />
  );
  const doubtful = rows.some((d) => d.signal);
  const count = (
    <>
      {num(rows.length)} {w.deals} · {dealTotal(rows, currency)}
    </>
  );
  const win = (d: SalesDeal) => (
    <GlyphButton
      variant="ghost"
      label={`${w.win} ${d.name}`}
      disabled={busy}
      onClick={() =>
        void run(
          () => onWon?.(d, true),
          w.win,
          () => onWon?.(d, false),
        )
      }
    >
      <Check className="size-4" />
    </GlyphButton>
  );
  return (
    <div className="people-work @container w-full min-w-0">
      <div className={activity ? "grid items-start gap-4 @4xl:grid-cols-3" : undefined}>
        <div className="min-w-0 space-y-3 @4xl:col-span-2">
          <TablePanel
            {...address}
            blockTitle={!page}
            id="closing"
            rowHref={rowHref}
            title={
              page ? (
                <span className="text-body font-normal text-ink-secondary">{count}</span>
              ) : (
                <span>
                  {w.closing}
                  <span className="mt-1 block text-body font-normal text-ink-secondary">{count}</span>
                </span>
              )
            }
            aside={narrow ? undefined : filters}
            overview={
              narrow ? <div className="px-4 pb-2">{filters}</div> : undefined
            }
            rowActions={narrow && onWon ? win : undefined}
            rows={rows}
            itemLabel={w.deals}
            getRowId={(d) => d.id}
            columns={[
              {
                id: "deal",
                header: w.deal,
                cell: (d) => (
                  <Person
                    name={d.company}
                    detail={
                      <>
                        <span className="@max-xl:block @max-xl:whitespace-normal">{d.id} · {d.name}</span>
                        <span className="block whitespace-normal @xl:hidden">
                          {dealTotal([d], currency)} · {dayMonth(d.close)} ·{" "}
                          {d.owner}
                        </span>
                        {d.signal && <span className="mt-1 block @xl:hidden"><StatusBadge tone={d.signal.tone}>{d.signal.label}</StatusBadge></span>}
                      </>
                    }
                  />
                ),
              },
              ...(doubtful
                ? [
                    {
                      id: "signal",
                      header: w.doubt,
                      priority: 2,
                      cell: (d: SalesDeal) => d.signal && <StatusBadge tone={d.signal.tone}>{d.signal.label}</StatusBadge>,
                    },
                  ]
                : []),
              {
                id: "owner",
                header: w.owner,
                priority: 3,
                cell: (d) => <Person quiet name={d.owner} />,
              },
              {
                id: "amount",
                header: w.value,
                priority: 2,
                cell: (d) => dealTotal([d], currency),
              },
              {
                id: "close",
                header: w.close,
                cell: (d) => (
                  <span className="text-xs text-ink-secondary">
                    {dayMonth(d.close)}
                  </span>
                ),
              },
              ...(!narrow && onWon
                ? [
                    {
                      id: "won",
                      header: w.won,
                      priority: 1,
                      cell: win,
                    },
                  ]
                : []),
            ]}
          />
        </div>
        {activity && (
          <PeoplePanel title={w.activity}>
            <ActivityTimeline compact label={w.activity} events={activity} />
          </PeoplePanel>
        )}
      </div>
    </div>
  );
}
