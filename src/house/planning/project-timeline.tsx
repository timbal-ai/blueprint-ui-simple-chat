import { useBlockFilters } from "@/house/list/use-block-filters";
import { addDays } from "@/house/format";
import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { CalendarBar } from "@/house/time/calendar-bar";
import { formatPeriod } from "@/house/time/period";
import { ResourceTimeline } from "@/house/time/resource-timeline";
import { useCalendarKeys } from "@/house/time/use-calendar-keys";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { monday } from "./schedule";
import {ProjectBoard} from "./project-board"
import "@/styles/project-timeline.css";

export interface ProjectStep {
  group?:string;
  progress?:number;
  id: string;
  label: string;
  owner: string;
  start: string;
  /** Last occupied day, inclusive. Omit for a milestone. */
  end?: string;
  after?: readonly string[];
}
export interface ProjectFilters { group?: string; zoom?: string; from?: string; picked?: string }
export interface ProjectTimelineProps {
  /** Each step name opens its record; bars stay selectable. */
  rowHref?: (row: ProjectStep) => string;
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  /** Keep the group, zoom, week and selection in the address. */
  filters?: ProjectFilters;
  /** Receive the updated view for Back. */
  onFiltersChange?: (next: ProjectFilters) => void;
  /** Write the rescheduled plan and the step that initiated the change. */
  onChange?:(steps:readonly ProjectStep[], changed: ProjectStep)=>void|Promise<void>;
  label: string;
  steps: readonly ProjectStep[];
  /** Project-local timestamp, YYYY-MM-DDTHH:mm. */
  now: string;
  className?: string;
}

export function ProjectTimeline(props:ProjectTimelineProps) {
  return props.onChange?<ProjectBoard {...props} onChange={props.onChange}/>:<ReadOnlyTimeline {...props}/>
}
function ReadOnlyTimeline({ rowHref, filters, onFiltersChange, label, steps, now, className }: ProjectTimelineProps) {
  const say = words.work.planning.project;
  const day = now.slice(0,10);
  const [{ from = monday(day), picked }, update] = useBlockFilters<ProjectFilters>({}, filters, onFiltersChange);
  const setFrom = (from: string) => update({ from });
  const to = addDays(from,6);
  const visible = steps.filter(step => step.start <= to && (step.end ?? step.start) >= from);
  const active = visible.find(step => step.id === picked) ?? visible[0];
  const before = steps.filter(step => active?.after?.includes(step.id));
  const after = steps.filter(step => step.after?.includes(active?.id));
  const move = { onPrevious: () => setFrom(addDays(from,-7)), onNext: () => setFrom(addDays(from,7)), onToday: () => setFrom(monday(day)) };
  const keys = useCalendarKeys(move);
  const links = (heading: string, items: ProjectStep[]) => items.length > 0 && <div className="flex flex-wrap items-center gap-1">
    <span className="mr-1 text-xs text-ink-secondary">{heading}</span>
    {items.map(step => <Button key={step.id} size="sm" variant="outline" className="min-h-11 sm:min-h-8" onClick={() => {
      update({ picked: step.id, from: visible.includes(step) ? from : monday(step.start) });
    }}>{step.label}</Button>)}
  </div>;
  return (
    <section aria-label={label} onKeyDown={keys} className={cn("flex min-w-0 flex-col gap-3 text-body text-ink",className)}>
      <CalendarBar label={label} period={formatPeriod({ from,to },day)} canToday={day < from || day > to} {...move} />
      {!active ? <p className="text-ink-secondary">{say.empty}</p> : <>
        <SideScroll aria-label={label} className="project-window">
          <ResourceTimeline label={label} className="project-week" rowsLabel={say.work}
            rowHref={rowHref && (row => rowHref(visible.find(step => step.id === row.id)!))}
            rows={visible.map(step => ({ id: step.id, label: step.label, meta: step.owner }))}
            items={visible.map(step => ({ id: step.id, row: step.id, start: step.start, end: step.end ?? step.start,
              state: step.end ? "task" : "milestone", label: step.end ? step.owner : "◆", meta: step.label }))}
            states={{ task: { label: say.task, look: "soft" }, milestone: { label: say.milestone, look: "solid" } }}
            from={from} days={7} now={now} selectedId={active.id} onSelect={item => update({ picked: item.id })} />
        </SideScroll>
        {!rowHref && <div aria-live="polite" className="flex flex-wrap items-center justify-between gap-3 rounded-(--r-card) bg-card p-4 shadow-(--shadow-surface)">
          <div><h3 className="font-medium">{active.label} · {active.owner}</h3>
            <p className="text-xs text-ink-secondary">{formatPeriod({ from: active.start,to: active.end ?? active.start },day)}</p>
            {before.some(step => (step.end ?? step.start) >= active.start) && <p className="text-xs text-destructive">{say.conflict}</p>}
          </div>
          {links(say.depends,before)}{links(say.next,after)}
        </div>}
      </>}
    </section>
  );
}
