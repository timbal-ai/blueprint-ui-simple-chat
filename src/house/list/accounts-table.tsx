import { StatusBadge } from "@/house/state/status-badge";
import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import type { DataTableSort } from "@/house/controls/data-table";
import { People } from "@/house/access/start-layout";
import { Meter } from "@/house/figures/marks";
import { dayMonth, dayMonthYear, daysBetween, money, num, pct, pctMoved, signed, today } from "@/house/format";
import { words } from "@/house/locale";
import { Avatar } from "@/stacks/ui/avatar";
import { GlyphButton } from "@/house/controls/glyph-button";
import { ChevronDown, ChevronRight } from "@/house/icons";
import { TablePanel } from "./table-panel";
import type { ListAddress } from "./use-table-address";
import { type Renewal } from "./portfolio";

export type { Renewal } from "./portfolio";
const score = (r: Renewal) => r.history.at(-1) ?? 0;
const revenue = (rows: Renewal[]) => rows.reduce((n, x) => n + x.annual, 0);
const pipeline = (rows: Renewal[]) => rows.flatMap((x) => x.deals).reduce((n, x) => n + x.cents, 0);
const healthTone = (n: number) => n < 50 ? "warning" : n < 80 ? "orange" : "success";
function Health({ row }: { row: Renewal }) {
  const n = score(row);
  return (
    <StatusBadge tone={healthTone(n)} emphasis="filled" progress={n < 50 ? "none" : n < 80 ? "partial" : "complete"}>
      {row.health}
    </StatusBadge>
  );
}
function Breakdown({ row: r }: { row: Renewal }) {
  const t = words.work.planning.portfolio;
  return (
    <div className="grid min-w-0 gap-5 rounded-xl bg-surface-sunken p-4 text-xs whitespace-normal md:grid-cols-3">
      <div className="grid content-start gap-3">
        <p className="font-medium">{t.contacts}</p>
        {r.contacts.map((c) => (
          <div className="flex items-center gap-2" key={c.name}>
            <Avatar name={c.name} size="sm" />
            <div className="mr-auto">
              <span className="text-sm font-medium text-ink">{c.name}</span> · {c.role}
              <p className="text-ink-secondary">{c.title}</p>
            </div>
            {dayMonth(c.touched)}
          </div>
        ))}
      </div>
      <div className="grid content-start gap-3">
        <p className="flex justify-between font-medium">
          {t.deals}
          <span>{money(pipeline([r]) / 100)}</span>
        </p>
        {r.deals.map((d) => (
          <div key={d.name} className="grid gap-1">
            <p className="flex justify-between">
              <span className="text-sm font-medium text-ink">{d.name}</span>
              <span>{money(d.cents / 100)}</span>
            </p>
            <Meter value={d.progress} className="w-full" />
            {d.stage} · {dayMonth(d.close)}
          </div>
        ))}
      </div>
      <div className="grid gap-2">
        <p className="flex justify-between font-medium">
          {t.trend}
          <span>
            {num(score(r))} · {signed(score(r) - (r.history[0] ?? 0), "")}
          </span>
        </p>
        <div className="flex h-10 items-end gap-1" aria-label={r.history.map((n) => num(n)).join(", ")}>
          {r.history.map((n, i) => (
            <span
              key={i}
              className="flex-1 rounded-sm bg-ink/25 last:bg-ink"
              style={{ height: `${Math.min(100, Math.max(0, n))}%` }}
            />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            {t.seats} · {num(r.used)}/{num(r.seats)}
            <Meter className="mt-1 w-full" value={r.used / (r.seats || 1)} />
          </div>
          <div>
            {t.weeks} · {pct(r.weekly)}
            <Meter className="mt-1 w-full" value={r.weekly} />
          </div>
        </div>
        <p className="text-ink-secondary">{r.notes}</p>
      </div>
    </div>
  );
}
export interface AccountsTableProps {
  title: string;
  rows: Renewal[];
  initialOpen?: string;
  onExpand?: (id: string | null) => void;
  /** Each account's own page: the row opens it and its arrow unfolds the breakdown. */
  rowHref?: (row: Renewal) => string;
  /** The search, order and page in the URL (`useTableAddress`). */
  address?: ListAddress;
  /** The list is the screen: the page's header names it. */
  page?: boolean;
}
export function AccountsTable({ title, rows, initialOpen, onExpand, rowHref, address, page }: AccountsTableProps) {
  const { portfolio: t, tasks } = words.work.planning;
  const [open, set] = useState<string | null>(initialOpen ?? null);
  const [ownSort, orderOwn] = useState<DataTableSort>({ id: "annual", dir: "desc" });
  const sort = address?.sort ?? ownSort;
  const order = address?.onSortChange ?? orderOwn;
  const unfold = (r: Renewal) => {
    const next = r.id === open ? null : r.id;
    set(next);
    onExpand?.(next);
  };
  const [health, filter] = useState("");
  const total = revenue(rows);
  const groups = [...new Set(rows.map((r) => r.health))].map((label) => ({ label, rows: rows.filter((r) => r.health === label) }));
  return (
    <TablePanel<Renewal>
      {...address}
      blockTitle={!page}
      id="renewal-accounts"
      title={page ? <span className="sr-only">{title}</span> : title}
      rowHref={rowHref}
      rowActions={rowHref ? (r) => (
        <GlyphButton size="sm" variant="ghost" label={`${words.work.people.details} · ${r.name}`} aria-expanded={r.id === open} onClick={() => unfold(r)}>
          {r.id === open ? <ChevronDown /> : <ChevronRight />}
        </GlyphButton>
      ) : undefined}
      itemLabel={t.accounts}
      itemOne={t.account}
      rows={health ? rows.filter((r) => r.health === health) : rows}
      getRowId={(r) => r.id}
      sort={sort}
      onSortChange={order}
      overview={
        <div className="grid items-center gap-4 px-4 pb-3 text-body md:grid-cols-2">
          <div className="grid gap-4">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {[
                [t.annual, total],
                [t.deals, pipeline(rows)],
              ].map(([label, n]) => (
                <div key={label} className="text-xs text-ink-secondary">
                  {label}
                  <p className="mt-1 text-figure font-medium text-ink tabular-nums">{money(Number(n) / 100)}</p>
                </div>
              ))}
            </div>
            <SegmentedControl
              className="justify-self-start"
              aria-label={t.sort}
              value={sort?.id ?? ""}
              onValueChange={(id) => order({ id, dir: id === "annual" ? "desc" : "asc" })}
              options={["annual", "health", "renewal"].map((value) => ({ value, label: t[value as "annual" | "health" | "renewal"] }))}
            />
          </div>
          <div className="grid gap-2 rounded-xl bg-surface-sunken p-3 text-xs">
            <p>
              {t.annual} · {t.health}
            </p>
            <div className="flex h-2 gap-0.5 rounded-full bg-fill" aria-hidden>
              {groups.map((g) => (
                <span
                  key={g.label}
                  data-tone={healthTone(score(g.rows[0]))}
                  data-selected={health === g.label}
                  className="rounded-full bg-(--tone-chip) data-[selected=true]:outline-2 data-[selected=true]:outline-offset-1 data-[selected=true]:outline-ink"
                  style={{ flexGrow: revenue(g.rows) }}
                />
              ))}
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              {groups.map((g) => (
                <button
                  type="button"
                  key={g.label}
                  className="min-h-11 rounded-lg px-2 text-left hover:bg-fill aria-pressed:ring-1 aria-pressed:ring-brand"
                  aria-pressed={health === g.label}
                  onClick={() => filter(health === g.label ? "" : g.label)}
                >
                  <Health row={g.rows[0]} /> · {num(g.rows.length)}
                  <span className="block text-ink-secondary">
                    {money(revenue(g.rows) / 100)} · {pct(revenue(g.rows) / (total || 1))}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      }
      onOpen={unfold}
      openId={open}
      rowDetail={(r) => (r.id === open ? <Breakdown row={r} /> : null)}
      columns={[
        {
          id: "name",
          header: t.account,
          cell: (r) => (
            <span className="flex items-center gap-3">
              {!rowHref && (open === r.id ? <ChevronDown aria-hidden className="size-4 text-ink-tertiary" /> : <ChevronRight aria-hidden className="size-4 text-ink-tertiary" />)}
              <span>
                <span className="text-sm font-medium text-ink">{r.name}</span>
                <span className="block text-xs text-ink-secondary">
                  {r.plan} · {num(r.seats)}
                </span>
              </span>
            </span>
          ),
        },
        {
          id: "health",
          header: t.health,
          sortValue: score,
          priority: 1,
          cell: (r) => (
            <span className="inline-flex items-center gap-2">
              <Health row={r} />
              {num(score(r))}
            </span>
          ),
        },
        {
          id: "annual",
          header: t.annual,
          sortValue: (r) => r.annual,
          numeric: true,
          priority: 2,
          cell: (r) => (
            <span>
              {money(r.annual / 100)}
              <span className="block text-xs text-ink-secondary">{pctMoved(r.growth)}</span>
            </span>
          ),
        },
        {
          id: "renewal",
          header: t.renewal,
          priority: 2,
          sortValue: (r) => r.renewal,
          cell: (r) => (
            <span>
              {dayMonthYear(r.renewal)}
              <span className="block text-xs text-ink-secondary">
                {t.days} · {num(daysBetween(today(), r.renewal))}
              </span>
            </span>
          ),
        },
        { id: "contacts", header: t.contacts, priority: 4, cell: (r) => <People names={r.contacts.map((c) => c.name)} /> },
        {
          id: "owner",
          header: tasks.owner,
          priority: 3,
          cell: (r) => (
            <span className="flex items-center gap-2">
              <Avatar name={r.owner} size="sm" />
              <span className="text-body text-ink-secondary">{r.owner}</span>
            </span>
          ),
        },
      ]}
    />
  );
}
