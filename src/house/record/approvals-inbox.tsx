import { BlockHeader } from "@/house/layout/block-header";
import { useRef, useState } from "react";
import { words } from "@/house/locale";
import { ago, num, dateTime } from "@/house/format";
import { GroupedList } from "@/house/list/grouped-list";
import { usePreview } from "@/house/list/use-preview";
import { RecordLink } from "@/lib/record-link";
import { Blank, PeoplePanel } from "@/house/list/people-parts";
import { Button } from "@/stacks/ui/button";
import { Switch } from "@/stacks/ui/switch";
import { Select } from "@/house/controls/select";
import { useAction, confirmAction } from "@/house/assistant/actions";
import { PropertiesPanel, type Property } from "./properties-panel";
import { Discussion, type DiscussionProps } from "./discussion";
import { queueOrder, type DecisionItem } from "./decision-queue-model";
import { DecisionActs, type Decision } from "./decision-queue";
import { ActivityTimeline, type ActivityEvent } from "./activity-timeline";
import { StatusBadge } from "@/house/state/status-badge";
import { Check, Sliders, TriangleAlert } from "@/house/icons";
export interface ReviewItem extends DecisionItem {
  urgent?: boolean;
  warning?: string;
  expires?: string;
  facts: readonly Property[];
  actions: readonly Decision[];
  discussion?: DiscussionProps;
  /** Only for decisions the service can actually reverse. */
  undo?: (decision: Decision) => void | Promise<void>;
}
export type ApprovalRule = { id: string; label: string; detail: string } & (
  | { value: boolean; change: (value: boolean) => void | Promise<void> }
  | {
      value: string;
      options: readonly { label: string; value: string }[];
      change: (value: string) => void | Promise<void>;
    }
);
export type ApprovalFilters = { selected: string; folded?: string[] };
export interface ApprovalsInboxProps {
  /** Open the review from its preview title, or from each narrow row. */
  rowHref?: (item: ReviewItem) => string;
  /** Leave the heading to the page, keeping the queue figures. */
  page?: boolean;
  /** Restore the preview and folded groups on Back. */
  filters?: ApprovalFilters;
  /** Save the current queue view in the address. */
  onFiltersChange?: (filters: ApprovalFilters) => void;
  items: readonly ReviewItem[];
  events: ActivityEvent[];
  rules: readonly ApprovalRule[];
  onDecide: (item: ReviewItem, choice: Decision) => void | Promise<void>;
}
export function ApprovalsInbox({
  page, rowHref, filters, onFiltersChange,
  items,
  events,
  rules,
  onDecide,
}: ApprovalsInboxProps) {
  const { frame, direct } = usePreview<HTMLElement>(!!rowHref, 42);
  const w = words.work.people,
    [own, set] = useState<ApprovalFilters>({ selected: "" }),
    { selected: id, folded } = filters ?? own,
    { busy, run } = useAction(),
    [result, finish] = useState<{ subject: ReviewItem; decision: Decision }>(),
    detail = useRef<HTMLDivElement>(null),
    settings = useRef<HTMLDivElement>(null);
  const { waiting } = queueOrder([...items]),
    ordered = [...waiting].sort(
      (a, b) => Number(!!b.urgent) - Number(!!a.urgent),
    ),
    item = ordered.find((i) => i.id === id) ?? result?.subject ?? ordered[0];
  const decided = result?.subject.id === item?.id && result;
  function pick(selected: string, closed = folded) {
    const next = { selected, folded: closed };
    set(next);
    onFiltersChange?.(next);
  }
  function open(subject: ReviewItem, reply = false) {
    pick(subject.id);
    requestAnimationFrame(() => {
      if (reply) detail.current?.querySelector("textarea")?.focus();
      else detail.current?.focus();
    });
  }
  function undo() {
    if (!result?.subject.undo || result.decision.final) return;
    const { subject, decision } = result;
    void run(async () => {
      await subject.undo!(decision);
      finish(undefined);
      pick(subject.id);
    }, w.saved);
  }
  const groups = [true, false].map((urgent) => ({
    id: String(urgent),
    label: urgent ? w.urgent : w.pending,
    rows: ordered
      .filter((i) => !!i.urgent === urgent)
      .map((i) => ({
        id: i.id,
        title: i.title,
        person: i.who,
        description: (
          <>
            {i.who} · {i.detail}
          </>
        ),
        trailing: (
          <span className="text-xs text-ink-secondary">{ago(i.since)}</span>
        ),
        actions: !direct && (
          <div className="flex gap-2 px-3 pb-2">
            {i.discussion && (
              <Button variant="outline" size="xs" onClick={() => open(i, true)}>
                {w.reply}
              </Button>
            )}
            <Button size="xs" variant="outline" onClick={() => open(i)}>
              {w.open}
            </Button>
          </div>
        ),
      })),
  }));
  return (
    <section ref={frame} className="people-work @container w-full space-y-4 text-body text-ink">
      <header className="flex flex-wrap items-center justify-between gap-2">
        {item || page ? (
          <div>
            {!page && <h3 className="text-heading font-medium">{w.reviews}</h3>}
            <p className="text-body text-ink-secondary">
              {num(waiting.length)} {w.approveHelp} ·{" "}
              {waiting.length
                ? `${w.oldest} ${ago(waiting[0].since)}`
                : words.queue.clear}
            </p>
          </div>
        ) : (
          <BlockHeader title={w.reviews} line={words.queue.clear} />
        )}
        {!!rules.length && (
          <Button
            leadingIcon={<Sliders />}
            variant="outline"
            onClick={() => {
              settings.current?.focus();
              settings.current?.scrollIntoView({ block: "nearest" });
            }}
          >
            {w.rules}
          </Button>
        )}
      </header>
      <div className="grid items-start gap-4 @2xl:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <div className="rounded-2xl bg-card p-3 shadow-(--shadow-surface)">
            <GroupedList
              className="people-approvals"
              groups={groups}
              rowHref={direct && rowHref ? (row) => rowHref(ordered.find((i) => i.id === row.id)!) : undefined}
              selected={item?.id}
              folded={folded}
              onFoldChange={(closed) => pick(id, closed)}
              onSelect={pick}
              empty={words.queue.clear}
            />
            {result && (
              <div
                role="status"
                className="mt-2 flex items-center gap-2 rounded-xl bg-surface-sunken px-3 py-2 text-xs"
              >
                <Check className="size-4 shrink-0" />
                {result.decision.done} · {result.subject.title}
                {result.subject.undo && !result.decision.final && (
                  <Button
                    className="ml-auto"
                    variant="outline"
                    size="xs"
                    disabled={busy}
                    onClick={undo}
                  >
                    {w.undo}
                  </Button>
                )}
              </div>
            )}
          </div>
          {!!events.length && (
            <PeoplePanel title={w.outcomes}>
              <ActivityTimeline
                compact
                events={events}
                label={w.outcomes}
                visible={4}
              />
            </PeoplePanel>
          )}
        </div>
        <div ref={detail} tabIndex={-1} className="min-w-0 space-y-4">
          {!direct && (item ? (
            <PeoplePanel
              key={item.id}
              primary
              title={rowHref ? <RecordLink to={rowHref(item)} className="hover:underline">{item.title}</RecordLink> : item.title}
              subtitle={item.who}
              end={
                item.urgent && (
                  <StatusBadge
                    tone="warning"
                    emphasis={decided ? "quiet" : "filled"}
                  >
                    {w.risk}
                  </StatusBadge>
                )
              }
            >
              <p className="text-ink-secondary">{item.detail}</p>
              {item.warning && (!decided || decided.decision.final) && (
                <p className="flex items-center gap-2 rounded-xl border border-hairline px-3 py-2">
                  <TriangleAlert className="size-4 shrink-0" />
                  {item.warning}
                </p>
              )}
              <PropertiesPanel
                className="[&_h3]:text-heading"
                fields={item.facts}
                title={w.details}
              />
              {decided ? (
                <StatusBadge progress="complete">
                  {decided.decision.done}
                </StatusBadge>
              ) : (
                <>
                  {item.expires && (
                    <p className="text-xs text-ink-secondary">
                      {w.expires} · {dateTime(item.expires)}
                    </p>
                  )}
                  {item.discussion && <Discussion {...item.discussion} />}
                  <DecisionActs
                    disabled={busy}
                    decisions={item.actions.map((a) => ({
                      ...a,
                      question: a.question ?? `${a.label} · ${item.title}`,
                      final: !item.undo || a.final === true,
                    }))}
                    onDecide={(d) => {
                      const act = async () => {
                        await onDecide(item, d);
                        finish({ subject: item, decision: d });
                        pick("");
                      };
                      return d.final ? confirmAction(act) : run(act);
                    }}
                  />
                </>
              )}
            </PeoplePanel>
          ) : (
            <Blank />
          ))}
          {!!rules.length && (
            <div
              tabIndex={-1}
              ref={settings}
              className="rounded-2xl focus-visible:outline-brand"
            >
              <PeoplePanel title={w.rules}>
                {rules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3"
                  >
                    <div>
                      {rule.label}
                      <p className="text-xs text-ink-secondary">
                        {rule.detail}
                      </p>
                    </div>
                    {"options" in rule ? (
                      <div className="w-40">
                        <Select
                          aria-label={rule.label}
                          disabled={busy}
                          options={rule.options}
                          value={rule.value}
                          onValueChange={(v) =>
                            void run(
                              () => rule.change(v),
                              w.saved,
                              () => rule.change(rule.value),
                            )
                          }
                        />
                      </div>
                    ) : (
                      <Switch
                        aria-label={rule.label}
                        disabled={busy}
                        checked={rule.value}
                        onCheckedChange={(v) =>
                          void run(
                            () => rule.change(v),
                            w.saved,
                            () => rule.change(rule.value),
                          )
                        }
                      />
                    )}
                  </div>
                ))}
              </PeoplePanel>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
