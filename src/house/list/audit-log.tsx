import { StatusBadge } from "@/house/state/status-badge";
import { groupBoard } from "./board-model";
import { useState } from "react";
import { RecordLink } from "@/lib/record-link";
import { num, today, time, addDays, dayMonth } from "@/house/format";
import { words } from "@/house/locale";
import { dayOf } from "@/house/record/activity-timeline-model";
import { JsonViewer, type JsonValue } from "@/house/controls/json-viewer";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import {
  ShieldCheck,
  Pencil,
  ChevronDown,
  ChevronUp,
  type IconComponent,
} from "@/house/icons";
import { Blank, CountTabs, PeoplePanel } from "./people-parts";
import { filterCounts } from "./people-model";
export interface AuditRecord {
  id: string;
  actor: string;
  action: string;
  at: string;
  area: string;
  source: string;
  before?: string;
  after?: string;
  sensitive?: boolean;
  data: JsonValue;
  icon?: IconComponent;
}
export type AuditFilters = { area: string; limit: number };
export interface AuditLogProps {
  /** The action links to the changed record; raw data still expands here. */
  rowHref?: (event: AuditRecord) => string;
  /** Leave the heading to the page and keep the activity figures. */
  page?: boolean;
  /** Restore the area and number of events shown on Back. */
  filters?: AuditFilters;
  /** Save the area or a longer history in the address. */
  onFiltersChange?: (filters: AuditFilters) => void;
  events: readonly AuditRecord[];
  subtitle: string;
  retentionDays: number;
  pageSize?: number;
}
export function AuditLog({
  page, rowHref, filters, onFiltersChange,
  events,
  subtitle,
  retentionDays,
  pageSize = 10,
}: AuditLogProps) {
  const w = words.work.people,
    [own, set] = useState({ area: "", limit: pageSize }),
    { area, limit } = filters ?? own,
    [open, show] = useState("");
  function change(next: AuditFilters) {
    set(next);
    onFiltersChange?.(next);
  }
  const rows = events
    .filter((e) => Number.isFinite(Date.parse(e.at)))
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const filtered = rows.filter((e) => !area || e.area === area),
    shown = filtered.slice(0, limit);
  const groups = groupBoard(shown, (e) => dayOf(e.at, today()));
  const dates = groupBoard(filtered, (e) => today(new Date(e.at)));
  const volumes = Array.from(
    { length: 7 },
    (_, i) => dates.get(addDays(today(), i - 6))?.length ?? 0,
  );
  return (
    <PeoplePanel
      page={page}
      primary
      title={w.audit}
      subtitle={subtitle}
      end={
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-heading font-medium">
              {num(filtered.length)}
            </span>
            <p className="text-xs text-ink-secondary">
              {w.sensitive} · {num(filtered.filter((e) => e.sensitive).length)}
            </p>
          </div>
          <div
            className="flex h-9 items-end gap-1"
            role="img"
            aria-label={volumes
              .map((n, i) => `${dayMonth(addDays(today(), i - 6))}: ${num(n)}`)
              .join(", ")}
          >
            {volumes.map((n, i) => (
              <span
                key={i}
                className="min-h-1 w-1.5 rounded-full bg-ink-tertiary last:bg-ink"
                style={{ height: `${(n * 100) / Math.max(1, ...volumes)}%` }}
              />
            ))}
          </div>
        </div>
      }
    >
      <CountTabs
        items={filterCounts(rows, w.all, (e) => e.area)}
        value={area}
        change={(id) => {
          change({ area: id, limit: pageSize });
          show("");
        }}
      />
      <div className={page ? "space-y-3" : "max-h-96 space-y-3 overflow-y-auto"}>
        {!shown.length && <Blank />}
        {Array.from(groups, ([day, list]) => (
          <section key={day}>
            <h4 className="mb-2 text-xs text-ink-secondary">{day}</h4>
            {list.map((e) => {
              const Icon = e.icon ?? (e.sensitive ? ShieldCheck : Pencil),
                isOpen = open === e.id,
                Arrow = isOpen ? ChevronUp : ChevronDown;
              return (
                <article
                  key={e.id}
                  className="relative ml-4 border-l border-hairline pb-3 pl-6 last:border-transparent"
                >
                  <span className="absolute -left-4 grid size-8 place-items-center rounded-full border border-hairline bg-card">
                    <Icon className="size-4" />
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <Avatar name={e.actor} size="xs" />
                    <span className="text-body text-ink-secondary">
                      {e.actor}
                    </span>
                    <span className="text-sm font-medium text-ink">
                      {rowHref ? <RecordLink to={rowHref(e)} className="hover:underline">{e.action}</RecordLink> : e.action}
                    </span>
                    <time className="ml-auto text-xs text-ink-secondary">
                      {time(e.at)}
                    </time>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                    {e.before && (
                      <>
                        <s>{e.before}</s> →
                      </>
                    )}
                    {e.after && <StatusBadge>{e.after}</StatusBadge>}
                    {e.source}
                    {e.sensitive && <StatusBadge>{w.sensitive}</StatusBadge>}
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-expanded={isOpen}
                      className="ml-auto"
                      onClick={() => show(isOpen ? "" : e.id)}
                    >
                      {w.raw}
                      <Arrow className="size-4" />
                    </Button>
                  </div>
                  {isOpen && (
                    <JsonViewer
                      title={e.id}
                      data={e.data}
                      className="max-w-none!"
                      maxHeight={168}
                    />
                  )}
                </article>
              );
            })}
          </section>
        ))}
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 text-xs text-ink-secondary">
        {num(shown.length)}/{num(filtered.length)} · {w.retention}{" "}
        {num(retentionDays)} {w.days}
        {limit < filtered.length && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => change({ area, limit: limit + pageSize })}
          >
            {w.older} · {num(filtered.length - limit)}
          </Button>
        )}
      </footer>
    </PeoplePanel>
  );
}
