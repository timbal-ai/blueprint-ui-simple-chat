import type { ListAddress } from "@/house/list/use-table-address";
import { previewOnReturn, useBeside } from "@/house/list/use-beside";
import { RecordLink } from "@/lib/record-link";
import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { dayMonth, daysBetween, minorCurrency, num, pctMoved, today as now } from "@/house/format";
import { ClockHistory } from "@/house/icons";
import { TablePanel, type BulkAction } from "@/house/list/table-panel";
import { matchRows, optionsFrom, type TableFilter } from "@/house/list/table-filter";
import { words } from "@/house/locale";
import { Avatar } from "@/stacks/ui/avatar";
import { CopyButton } from "@/stacks/ui/copy-button";
import { Desk, Head, Fact, Surface, Flag } from "./finance-ui";
import { type Account, type Action, type Entry, total } from "./ledger";
import { Row } from "./parts";

export interface Receivable {
  id: string;
  customer: string;
  account: string;
  address: string;
  due: string;
  state: "draft" | "sent" | "paid";
  lines: readonly (Entry & { quantity: number })[];
  link?: string;
  history: readonly { date: string; label: string }[];
}
export interface InvoicesWorkspaceProps extends Account {
  /** Open the record from its preview title, or directly from a narrow list. */
  rowHref?: (row: Receivable) => string;
  /** Let the screen name this block, keeping its totals. */
  page?: boolean;
  /** Keep search, state and account filters, sort and page in the URL. */
  address?: ListAddress;
  rows: Receivable[];
  today?: string;
  initialId?: string;
  previous?: { paid: number; late: number };
  onAction: Action<{ action: "send" | "remind" | "pay"; ids: string[] }>;
}
export function InvoicesWorkspace({ rowHref, page, address, rows, today = now(), previous, currency, initialId, onAction, ...desk }: InvoicesWorkspaceProps) {
  const { grid, beside } = useBeside(!!rowHref);
  const { desk: s, common: c, send } = words.work.money,
    { format } = minorCurrency(currency);
  const [id, pick] = useState(() => previewOnReturn(rows, rowHref) ?? initialId),
    [ownFilters, filter] = useState<TableFilter[]>([]),
    [ownQuery, searchFor] = useState("");
  const filters = address?.filters ?? ownFilters;
  const query = address?.query ?? ownQuery;
  const state = (r: Receivable) => (r.state === "sent" && r.due < today ? "late" : r.state);
  const amount = (r: Receivable) => total(r.lines);
  const sum = (list: Receivable[]) => list.reduce((v, r) => v + amount(r), 0);
  const open = rows.filter((r) => r.state === "sent"),
    late = sum(rows.filter((r) => state(r) === "late")),
    paid = sum(rows.filter((r) => r.state === "paid"));
  const comparison = (n: number, prev?: number) => (prev ? `${pctMoved(n / prev - 1)} ${s.previous}` : undefined);
  const search = { text: (r: Receivable) => [r.id, r.customer, r.account, r.address].join(" ") };
  const fields = [
    { id: "state", label: s.state, options: optionsFrom(rows, (r) => s[state(r)]), value: (r: Receivable) => s[state(r)] },
    { id: "account", label: s.account, options: optionsFrom(rows, (r) => r.account), value: (r: Receivable) => r.account },
  ];
  const found = matchRows(rows, { search, fields, filters, query });
  const item = found.find((r) => r.id === id) ?? found[0];
  const acts = { send: send.act, remind: s.remind, pay: s.pay };
  const available = (r: Receivable, action: keyof typeof acts) =>
    r.state !== "paid" && (action === "pay" || (action === "send") === (r.state === "draft"));
  const actions = ["send", "remind", "pay"] as const;
  const [selected, select] = useState<string[]>([]);
  return (
    <Desk {...desk}>
      {!page && <Head title={desk.label} />}
      <div className="grid gap-4 @xl:grid-cols-3">
        <Surface>
          <Fact label={s.open} value={format(sum(open))} note={`${s.invoice} · ${num(open.length)}`} />
        </Surface>
        <Surface>
          <Fact label={s.late} value={format(late)} note={comparison(late, previous?.late)} />
        </Surface>
        <Surface>
          <Fact label={s.paid} value={format(paid)} note={comparison(paid, previous?.paid)} />
        </Surface>
      </div>
      <div ref={grid} className="grid items-start gap-4 @4xl:grid-cols-3">
        <div className="min-w-0 wrap-normal @4xl:col-span-2">
          <TablePanel
            {...address}
            rowHref={beside ? undefined : rowHref}
            rows={rows}
            search={search}
            fields={fields}
            filters={filters}
            onFiltersChange={address?.onFiltersChange ?? filter}
            query={query}
            onQueryChange={address?.onQueryChange ?? searchFor}
            getRowId={(r) => r.id}
            pageSize={7}
            openId={beside ? item?.id : undefined}
            onOpen={(r) => pick(r.id)}
            columns={[
              {
                id: "id",
                header: s.invoice,
                sortValue: (r) => r.id,
                cell: (r) => (
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <span className="hidden @2xl:block">
                      <Avatar name={r.customer} />
                    </span>
                    <div>
                      <span className="text-sm font-medium">{r.customer}</span>
                      <div className="text-xs text-ink-secondary">
                        {r.id} · {dayMonth(r.due)}
                      </div>
                    </div>
                  </div>
                ),
              },
              { id: "account", header: s.account, priority: 3, sortValue: (r) => r.account, cell: (r) => r.account },
              { id: "amount", header: c.amount, numeric: true, priority: 1, sortValue: amount, cell: (r) => format(amount(r)) },
              {
                id: "state",
                header: s.state,
                priority: 2,
                sortValue: state,
                cell: (r) => <Flag alert={state(r) === "late"}>{s[state(r)]}</Flag>,
              },
            ]}
            selection={{
              selected,
              onSelectedChange: select,
              actions: actions
                .filter((action) => !selected.length || found.some((r) => selected.includes(r.id) && available(r, action)))
                .map<BulkAction<Receivable>>((action) => ({
                  id: action,
                  label: acts[action],
                  confirm: (list) => {
                    const chosen = list.filter((r) => available(r, action));
                    return {
                      title: `${acts[action]} · ${format(sum(chosen))}`,
                      description: chosen.map((r) => r.id).join(", ") || c.empty,
                    };
                  },
                  run: (list) => {
                    const ids = list.filter((r) => available(r, action)).map((r) => r.id);
                    if (ids.length) return onAction({ action, ids });
                  },
                })),
            }}
          />
        </div>
        {beside && item && (
          <Surface key={item.id} className="space-y-4">
            <Head title={rowHref ? <RecordLink to={rowHref(item)} className="hover:underline">{item.id}</RecordLink> : item.id}>
              <Flag alert={state(item) === "late"}>{s[state(item)]}</Flag>
            </Head>
            <Fact
              label={item.state === "paid" ? s.paid : c.amount}
              size="display"
              value={format(amount(item))}
              note={
                <span className="text-body">
                  {item.due < today && item.state !== "paid" ? s.late : s.due} · {dayMonth(item.due)}
                  {item.state !== "paid" && ` · ${num(Math.abs(daysBetween(today, item.due)))} ${words.work.money.notice.days}`}
                </span>
              }
            />
            <div className="flex items-center gap-3 border-t border-hairline pt-4">
              <Avatar name={item.customer} />
              <div>
                <span className="text-sm font-medium">{item.customer}</span>
                <div className="text-xs text-ink-secondary">
                  {item.account} · {item.address}
                </div>
              </div>
            </div>
            <div>
              {item.lines.map((line) => (
                <Row label={`${line.label} × ${num(line.quantity)}`} key={line.id}>
                  {format(line.amount)}
                </Row>
              ))}
            </div>
            {item.link && item.state === "sent" && (
              <div className="flex items-center gap-2 rounded-xl bg-surface-sunken px-2 py-1 text-xs">
                <span className="flex-1">{item.link}</span>
                <CopyButton value={item.link} aria-label={s.copy} />
              </div>
            )}
            <div className="space-y-3 border-t border-hairline pt-4">
              {item.history.map((event, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <ClockHistory className="size-4 text-ink-secondary" />
                  <span className="flex-1">{event.label}</span>
                  <span className="text-ink-secondary">{dayMonth(event.date)}</span>
                </div>
              ))}
            </div>
            {item.state !== "paid" && (
              <div className="flex flex-wrap justify-between gap-2">
                {actions
                  .filter((a) => available(item, a))
                  .map((action) => (
                    <ConfirmButton
                      key={action}
                      variant={action === "pay" ? "primary" : "secondary"}
                      act={acts[action]}
                      title={`${acts[action]} · ${item.id}`}
                      description={`${item.customer} · ${format(amount(item))}`}
                      onConfirm={() => onAction({ action, ids: [item.id] })}
                    />
                  ))}
              </div>
            )}
          </Surface>
        )}
      </div>
    </Desk>
  );
}
