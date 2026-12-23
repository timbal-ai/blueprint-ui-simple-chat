import { GlyphButton } from "@/house/controls/glyph-button";
import { BlockHeader } from "@/house/layout/block-header";
import { StatusBadge } from "@/house/state/status-badge";
import { PriorityMark, type Priority } from "@/house/list/grouped-list";
import { useState, type KeyboardEvent } from "react";
import { TablePanel } from "@/house/list/table-panel";
import type { ListAddress } from "@/house/list/use-table-address";
import { CountTabs, PeoplePanel, Person } from "@/house/list/people-parts";
import { words } from "@/house/locale";
import { num, dateTime } from "@/house/format";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { useAction } from "@/house/assistant/actions";
import { ChevronDown, ChevronUp, X } from "@/house/icons";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { PropertiesPanel } from "./properties-panel";
import { ActivityTimeline, type ActivityEvent } from "./activity-timeline";
import { Discussion, type DiscussionProps } from "./discussion";
export interface ServiceRequest {
  id: string;
  title: string;
  customer: string;
  company: string;
  account: string;
  owner?: string;
  state: string;
  due: string;
  late?: boolean;
  priority?: string;
  level?: Priority;
  opened: string;
  channel: string;
  history: ActivityEvent[];
}
export interface RecordSideSheetProps {
  /** Open each request on its own page instead of in the sheet. */
  rowHref?: (request: ServiceRequest) => string;
  /** Leave the heading to the page, keeping open and overdue counts. */
  page?: boolean;
  /** Keep the state tab (view) and page in the URL. */
  address?: ListAddress;
  items: readonly ServiceRequest[];
  states: readonly string[];
  resolved: string;
  viewer: string;
  onChange: (
    item: ServiceRequest,
    patch: Partial<Pick<ServiceRequest, "owner" | "state">>,
  ) => void | Promise<void>;
  discussion: (item: ServiceRequest) => DiscussionProps;
}
export function RecordSideSheet({
  rowHref, page, address,
  items,
  states,
  resolved,
  viewer,
  onChange,
  discussion,
}: RecordSideSheetProps) {
  const w = words.work.people,
    phone = useMediaQuery("(max-width: 639px)"),
    [id, pick] = useState<string>(),
    [ownTab, set] = useState(""),
    tab = address ? address.viewId ?? "" : ownTab,
    { busy, run } = useAction();
  const rows = items.filter((r) => !tab || r.state === tab),
    at = rows.findIndex((r) => r.id === id),
    current = rowHref ? undefined : rows[at],
    open = items.filter((r) => r.state !== resolved);
  function key(e: KeyboardEvent) {
    if (
      e.defaultPrevented ||
      !current ||
      (e.target as HTMLElement).closest(
        'input,textarea,[contenteditable],[role="dialog"],[role="menu"]',
      )
    )
      return;
    if (e.key === "Escape") pick(undefined);
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      pick(rows[at + (e.key === "ArrowDown" ? 1 : -1)]?.id ?? id);
    }
  }
  const close = () => pick(undefined);
  return (
    <div
      className="people-work @container w-full text-body text-ink"
      onKeyDown={key}
    >
      <div
        className={cn("grid items-start gap-4", current && "@4xl:grid-cols-3")}
      >
        <div
          className={cn(
            "min-w-0 space-y-3",
            current && "@4xl:col-span-2 max-sm:hidden",
          )}
        >
          <header className="flex flex-wrap items-center justify-between gap-2">
            {current || page ? (
              <div>
                {!page && <h3 className="text-heading font-medium">{w.requests}</h3>}
                <p className="text-xs text-ink-secondary">
                  {num(open.length)} {w.open} ·{" "}
                  {num(open.filter((r) => r.late).length)} {w.overdue}
                </p>
              </div>
            ) : (
              <BlockHeader
                title={w.requests}
                line={
                  <>
                    {num(open.length)} {w.open} ·{" "}
                    {num(open.filter((r) => r.late).length)} {w.overdue}
                  </>
                }
              />
            )}
            {!phone && !rowHref && (
              <span className="text-xs text-ink-secondary">{w.step}</span>
            )}
          </header>
          <CountTabs
            value={tab}
            change={(state) => {
              (address?.onViewChange ?? set)(state);
              pick(
                phone || rowHref
                  ? undefined
                  : items.find((r) => !state || r.state === state)?.id,
              );
            }}
            items={["", ...states].map((state) => ({
              id: state,
              label: state || w.all,
              count: items.filter((r) => !state || r.state === state).length,
            }))}
          />
          <TablePanel
            {...address}
            className="people-table"
            title={<span className="sr-only">{w.ticket}</span>}
            itemLabel={w.requests}
            id="service-preview"
            rows={rows}
            pageSize={12}
            getRowId={(r) => r.id}
            rowHref={rowHref}
            openId={rowHref ? undefined : id}
            onOpen={rowHref ? undefined : (r) => pick(r.id)}
            columns={[
              {
                id: "request",
                header: w.ticket,
                cell: (r) => (
                  <div>
                    <span className="text-sm font-medium">{r.title}</span>
                    <div className="text-xs text-ink-secondary">
                      {current || phone ? `${r.id} · ${r.company}` : r.id}
                    </div>
                    {phone && (
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        <StatusBadge
                          progress={
                            r.state === resolved
                              ? "complete"
                              : r.owner
                                ? "partial"
                                : "none"
                          }
                        >
                          {r.state}
                        </StatusBadge>
                        {r.level && <PriorityMark priority={r.level} />}
                        {r.late ? (
                          <StatusBadge tone="warning">{r.due}</StatusBadge>
                        ) : (
                          r.due
                        )}
                        {r.owner && <Avatar size="xs" name={r.owner} />}
                      </div>
                    )}
                  </div>
                ),
              },
              ...(!current
                ? [
                    {
                      id: "company",
                      header: w.company,
                      cell: (r: ServiceRequest) => (
                        <Person name={r.company} detail={r.account} />
                      ),
                    },
                  ]
                : []),
              {
                id: "status",
                header: w.status,
                priority: 1,
                cell: (r) => (
                  <StatusBadge
                    progress={
                      r.state === resolved
                        ? "complete"
                        : r.owner
                          ? "partial"
                          : "none"
                    }
                  >
                    {r.state}
                  </StatusBadge>
                ),
              },
              ...(!current
                ? [
                    {
                      id: "priority",
                      header: w.priority,
                      cell: (r: ServiceRequest) => (
                        <span className="flex items-center gap-2">
                          {r.level && <PriorityMark priority={r.level} />}
                          {r.priority ?? "—"}
                        </span>
                      ),
                    },
                  ]
                : []),
              {
                id: "owner",
                header: w.owner,
                cell: (r) =>
                  r.owner ? (
                    current ? (
                      <Avatar size="xs" name={r.owner} />
                    ) : (
                      <Person quiet name={r.owner} />
                    )
                  ) : (
                    "—"
                  ),
              },
              {
                id: "due",
                header: w.deadline,
                cell: (r) =>
                  r.late ? (
                    <StatusBadge tone="warning">{r.due}</StatusBadge>
                  ) : (
                    <span className="text-xs text-ink-secondary">{r.due}</span>
                  ),
              },
            ]}
          />
        </div>
        {current && (
          <PeoplePanel
            primary
            title={current.title}
            subtitle={`${current.id} · ${num(at + 1)}/${num(rows.length)}`}
            end={
              <div className="flex gap-1">
                {[ChevronUp, ChevronDown, X].map((Icon, i) => (
                  <GlyphButton
                    key={i}
                    variant="ghost"
                    size="sm"
                    label={[w.previous, w.next, w.hide][i]}
                    disabled={
                      i === 0
                        ? at === 0
                        : i === 1
                          ? at === rows.length - 1
                          : false
                    }
                    onClick={() =>
                      i === 2 ? close() : pick(rows[at + (i ? 1 : -1)].id)
                    }
                  >
                    <Icon className="size-4" />
                  </GlyphButton>
                ))}
              </div>
            }
          >
            <Person
              name={current.customer}
              detail={`${current.company} · ${current.priority ?? current.channel}`}
            />
            <PropertiesPanel
              className="[&_h3]:text-heading"
              key={id}
              title={w.details}
              fields={[
                {
                  id: "state",
                  label: w.status,
                  kind: "state",
                  value: current.state,
                  options: states.map((id) => ({ id, label: id })),
                  onChange: async (state) => {
                    await onChange(current, { state });
                    if (tab && state !== tab)
                      pick((rows[at + 1] ?? rows[at - 1])?.id);
                  },
                },
                {
                  id: "owner",
                  label: w.owner,
                  kind: "text",
                  value: (
                    <>
                      {current.owner ?? "—"}
                      {current.owner !== viewer && (
                        <Button
                          disabled={busy}
                          variant="outline"
                          size="xs"
                          onClick={() =>
                            void run(
                              () => onChange(current, { owner: viewer }),
                              w.saved,
                              () => onChange(current, { owner: current.owner }),
                            )
                          }
                        >
                          {w.take}
                        </Button>
                      )}
                    </>
                  ),
                },
                {
                  id: "due",
                  label: w.deadline,
                  kind: "text",
                  value: current.due,
                },
                {
                  id: "opened",
                  label: w.opened,
                  kind: "text",
                  value: `${dateTime(current.opened)} · ${current.channel}`,
                },
                {
                  id: "company",
                  label: w.company,
                  kind: "text",
                  value: current.account,
                },
              ]}
            />
            <ActivityTimeline
              label={w.activity}
              events={current.history}
              visible={2}
            />
            <Discussion key={current.id + "-thread"} {...discussion(current)} />
          </PeoplePanel>
        )}
      </div>
    </div>
  );
}
