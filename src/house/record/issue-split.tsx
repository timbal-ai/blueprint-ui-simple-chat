import { useRef, useState } from "react";
import { GlyphButton } from "@/house/controls/glyph-button";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { dayMonth, daysBetween, num, pct, today } from "@/house/format";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronDown, ChevronRight, ChevronUp, FilterLines, Nodes, ThreeQuarterRing, User } from "@/house/icons";
import { BlockHeader } from "@/house/layout/block-header";
import { GroupedList, PriorityMark, type Priority } from "@/house/list/grouped-list";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";
import { StatusIcon } from "@/stacks/ui/status-icon";
import { Discussion } from "./discussion";
import { cycleProgress, issueGroups, type Issue, type IssueEdit, type IssueState } from "./issue-model";
import { PropertiesPanel, type PropertyOption } from "./properties-panel";
import { recordFace } from "./record-actions";
import { RecordMenu } from "./record-menu";

export type { Issue, IssueEdit, IssueState } from "./issue-model";
export interface IssueSplitProps {
  cycle: { name: string; project: string; from: string; to: string };
  today?: string;
  issues: readonly Issue[];
  states: readonly IssueState[];
  team: string;
  viewer: string;
  people: readonly string[];
  labels: readonly PropertyOption[];
  estimates?: readonly number[];
  onEdit: (issueId: string, edit: IssueEdit) => void | Promise<void>;
  onSelect?: (id: string) => void;
  className?: string;
}

const t = words.parts.datagrid.issues;
const priorities: Priority[] = ["urgent", "high", "medium", "low", "none"];
const shades = { done: "bg-ink/85", review: "bg-ink/60", active: "bg-ink/40", waiting: "bg-ink/20", parked: "bg-ink/10", cancelled: "bg-fill" };
const icons = { active: "in-progress", done: "done", waiting: "todo", parked: "backlog", cancelled: "canceled" } as const;

function Mark({ stage = "waiting" }: { stage?: IssueState["stage"] }) {
  return stage === "review" ? <ThreeQuarterRing className="size-4 shrink-0" />
    : <StatusIcon status={icons[stage]} label={null} className={stage === "done" ? "[&>g]:text-ink!" : undefined} />;
}

function Summary({ cycle, issues, states, today: now = today() }: IssueSplitProps) {
  const { done, total, fraction, parts } = cycleProgress(issues, states);
  const remaining = daysBetween(now, cycle.to);
  return <BlockHeader title={cycle.name}
    className="items-center border-b border-hairline p-4 @3xl/split:px-6 @3xl/split:py-5 [&_p]:mt-1 [&>div:last-child]:max-w-full @max-3xl/split:[&>div:last-child]:w-full"
    line={<>{cycle.project} · {dayMonth(cycle.from)} – {dayMonth(cycle.to)} · {remaining < 0 ? t.ended : `${num(remaining)} ${t.left}`}</>}
    aside={
    <div className="w-full space-y-2 text-xs tabular-nums @3xl/split:w-auto @3xl/split:min-w-80">
      <div className="flex justify-between gap-3"><span className="font-medium">{num(done)} / {num(total)} {t.completed}</span><span className="text-ink-secondary">{pct(fraction)}</span></div>
      <div className="flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-fill" aria-hidden>
        {parts.map(p => <span key={p.id} className={shades[p.stage]} style={{ flex: p.points }} />)}
      </div>
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-ink-secondary">{parts.map(p =>
        <span key={p.id} className="flex items-center gap-1.5"><span className={cn("size-2 rounded-full", shades[p.stage])} />{p.label} {num(p.points)}</span>)}</div>
    </div>
  } />;
}

function Facts({ issue, config, reveal }: { issue: Issue; config: IssueSplitProps; reveal: (state: string) => void }) {
  const { states, people, labels, estimates = [0, 1, 2, 3, 5, 8, 13, 21], onEdit } = config;
  const edit = (values: Extract<IssueEdit, { type: "fields" }>["values"]) => onEdit(issue.id, { type: "fields", values });
  const href = safeHref(issue.change?.href);
  return <aside className="min-w-0 space-y-3">
    <PropertiesPanel reference={issue.id} fields={[
      { id: "state", label: t.state, kind: "state", value: issue.state, options: states.map(s => ({ ...s, icon: <Mark stage={s.stage} /> })),
        onChange: async state => { await edit({ state }); reveal(state); } },
      { id: "priority", label: t.priority, kind: "priority", value: issue.priority, options: priorities.map(id => ({ id, label: t[id], icon: <PriorityMark priority={id} /> })),
        onChange: value => edit({ priority: priorities.find(id => id === value) ?? "none" }) },
      { id: "owner", label: t.owner, kind: "person", value: issue.owner ?? "", onChange: owner => edit({ owner: owner || null }),
        options: [{ id: "", label: words.parts.datagrid.facts.unassigned, icon: <User className="size-4" /> }, ...people.map(label => ({ id: label, label }))] },
      { id: "labels", label: t.labels, kind: "labels", value: issue.labels, options: labels, onChange: labels => edit({ labels }) },
      { id: "due", label: t.due, kind: "date", value: issue.due, onChange: due => edit({ due }) },
      { id: "points", label: t.estimate, kind: "number", unit: t.points, value: issue.points, options: estimates, onChange: points => edit({ points }) },
    ]} />
    <div className="rounded-2xl bg-surface-sunken p-4 text-xs text-ink-secondary">
      <h3 className="mb-2">{t.change}</h3>
      {issue.change ? <div className="flex items-start gap-2"><Nodes className="mt-1 size-4 shrink-0" /><div>
        <div className="text-body font-medium text-ink">{href ? <a className="hover:underline" href={safeHref(issue.change.href) ?? undefined} target="_blank" rel="noopener noreferrer">{issue.change.name}</a> : issue.change.name}</div>
        {issue.change.status}
      </div></div> : t.missing}
    </div>
  </aside>;
}

export function IssueSplit(props: IssueSplitProps) {
  const { cycle, issues, states, team, viewer, people, onEdit, onSelect, className } = props;
  const [scope, setScope] = useState("team");
  const [filter, setFilter] = useState<string[]>([]);
  const [folded, setFolded] = useState<string[]>([]);
  const [selected, select] = useState(() => issueGroups(issues, states, "team", team, viewer, []).rows[0]?.id ?? "");
  const [detail, showDetail] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const listing = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const restore = useRef<(() => void) | null>(null);
  const { groups, visible, rows } = issueGroups(issues, states, scope, team, viewer, filter);
  const position = Math.max(0, rows.findIndex(issue => issue.id === selected));
  const current = rows[position];
  const open = detail && !!current;
  function choose(id: string) {
    if (!open && listing.current) {
      const positions: [HTMLElement, number][] = [];
      for (let el: HTMLElement | null = listing.current; el; el = el.parentElement) {
        if (el.scrollTop) positions.push([el, el.scrollTop]);
      }
      const origin = document.activeElement;
      restore.current = () => {
        if (origin instanceof HTMLElement && origin.isConnected) origin.focus({ preventScroll: true });
        positions.forEach(([el, top]) => { el.scrollTop = top; });
      };
    }
    select(id);
    onSelect?.(id);
    showDetail(true);
    requestAnimationFrame(() => {
      if (back.current?.offsetWidth) {
        back.current.focus({ preventScroll: true });
        back.current.scrollIntoView({ block: "center" });
      }
    });
  }
  function reset() { setFilter([]); setScope("team"); showDetail(false); }
  return <section className={cn(recordFace, "@container/split", className)}>
    <Summary {...props} />
    <div className="flex">
      <div ref={listing} className={cn("w-full min-w-0 p-3 @3xl/split:block @3xl/split:w-2/5 @3xl/split:max-w-md @3xl/split:shrink-0 @3xl/split:border-r @3xl/split:border-hairline", open && "hidden")}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-2 pt-2">
          <div className="w-full @3xl/split:w-auto"><h3 className="text-heading font-medium">{t.title}</h3><p className="mt-0.5 text-xs text-ink-secondary">{num(rows.length)} · {scope === "team" ? team : scope === "mine" ? viewer : t.all}</p></div>
          <SegmentedControl className="max-sm:h-13" aria-label={t.scope} size="sm" value={scope} onValueChange={value => { setScope(value); showDetail(false); }}
            options={["team", "mine", "all"].map((value, i) => ({ value, label: [t.team, t.mine, t.all][i] }))} />
          <div className="@3xl/split:w-full">
            <RecordMenu label={t.state} className="action-menu" triggerClassName="form-field inline-flex min-h-9 items-center gap-1.5 border border-hairline px-2.5 text-body hover:bg-surface-sunken max-sm:min-h-11"
              trigger={<><FilterLines className="size-3.5" />{t.state}{!!filter.length && ` (${num(filter.length)})`}<ChevronDown className="size-3" /></>}
              value={filter} onValueChange={setFilter} groups={[
                { items: groups.map(g => ({ id: g.id, label: `${g.label} (${num(g.issues.length)})`, icon: <Mark stage={g.stage} />, checkbox: true })) },
                { items: [{ id: "reset", label: t.reset, disabled: !filter.length, onSelect: () => setFilter([]) }] },
              ]} />
          </div>
        </div>
        <GroupedList selected={current?.id} folded={folded} onFoldChange={setFolded} onSelect={choose}
          groups={visible.map(g => ({ id: g.id, label: g.label, mark: <Mark stage={g.stage} />,
            rows: g.issues.map(i => ({ id: i.id, title: i.title, priority: i.priority, reference: i.id, person: i.owner })) }))}
          empty={<>{words.parts.datagrid.group.empty}{(filter.length > 0 || scope !== "team") && <button type="button" className="mx-auto block min-h-11 text-brand-ink" onClick={reset}>{t.reset}</button>}</>} />
      </div>
      {current && <div className={cn("min-w-0 flex-1 p-4 @3xl/split:block @3xl/split:p-6", !open && "hidden")}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
          <div className="flex items-center gap-2">
            <span className="@3xl/split:hidden"><GlyphButton ref={back} label={t.back} size="xs" onClick={() => {
              showDetail(false); requestAnimationFrame(() => restore.current?.());
            }}><ArrowLeft /></GlyphButton></span>
            <span className="hidden items-center gap-2 @3xl/split:flex">{cycle.project}<ChevronRight className="size-3" />{cycle.name}<ChevronRight className="size-3" /></span>
            <span className="font-medium text-ink">{current.id}</span>
          </div>
          <div className="flex items-center gap-1.5 tabular-nums">
            {num(position + 1)} / {num(rows.length)}
            <GlyphButton size="xs" label={t.previous} disabled={!position} onClick={() => choose(rows[position - 1].id)}><ChevronUp /></GlyphButton>
            <GlyphButton size="xs" label={t.next} disabled={position === rows.length - 1} onClick={() => choose(rows[position + 1].id)}><ChevronDown /></GlyphButton>
          </div>
        </div>
        <div key={current.id} className="grid grid-cols-1 items-start gap-6 @4xl/split:grid-cols-[minmax(0,1fr)_15rem] @5xl/split:grid-cols-[minmax(0,1fr)_16rem] @5xl/split:gap-8 @7xl/split:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="min-w-0">
            <h2 aria-live="polite" className="flex items-baseline gap-2.5 text-title font-medium text-balance @5xl/split:text-figure"><Mark stage={states.find(s => s.id === current.state)?.stage} />{current.title}</h2>
            <p className="mt-1.5 text-xs text-ink-secondary">{t.opened} {current.author} · {dayMonth(current.opened)}</p>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{current.description}</p>
            <Discussion className="mt-5" viewer={viewer} people={people} comments={current.comments} placeholder={`${words.parts.datagrid.thread.reply} · ${current.id}`}
              draft={drafts[current.id] ?? ""} onDraftChange={text => setDrafts(prev => ({ ...prev, [current.id]: text }))}
              resolved={!!current.resolvedBy} resolvedBy={current.resolvedBy}
              onResolve={value => onEdit(current.id, { type: "fields", values: { resolvedBy: value ? viewer : undefined } })}
              onReply={(text, id) => onEdit(current.id, { type: "reply", comment: { text, id, author: viewer, time: t.now } })}
              onUndoReply={id => onEdit(current.id, { type: "withdraw", id })}
              onRestoreReply={(comment, index) => onEdit(current.id, { type: "reply", comment, index })}
              onReact={(id, emoji) => onEdit(current.id, { type: "react", id, emoji })} />
          </div>
          <Facts issue={current} config={props} reveal={state => {
            setFolded(ids => ids.filter(id => id !== state));
            select(id => id === selected ? current.id : id);
          }} />
        </div>
      </div>}
    </div>
    <footer className="hidden items-center gap-1.5 border-t border-hairline px-6 py-3 text-xs text-ink-secondary @3xl/split:flex [&_kbd]:grid [&_kbd]:size-5 [&_kbd]:place-items-center [&_kbd]:rounded-md [&_kbd]:border [&_kbd]:border-hairline">
      <kbd><ArrowUp className="size-3" /></kbd><kbd><ArrowDown className="size-3" /></kbd>{t.move}
      <kbd className="ml-3"><ArrowLeft className="size-3" /></kbd><kbd><ArrowRight className="size-3" /></kbd>{t.fold}
      <span className="ml-auto">{t.hint}</span>
    </footer>
  </section>;
}
