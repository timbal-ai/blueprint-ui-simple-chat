import { RecordLink } from "@/lib/record-link";
import { useBlockFilters } from "@/house/list/use-block-filters";
import { useState } from "react";
import { config } from "@/app/config";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { addDays, dayMonth, minutes, num, time, today, weekday } from "@/house/format";
import { useNow } from "@/house/live/use-now";
import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { CalendarBar } from "@/house/time/calendar-bar";
import { formatPeriod } from "@/house/time/period";
import type { SlotDay } from "@/house/time/slot-picker";
import { useCalendarKeys } from "@/house/time/use-calendar-keys";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { localClock, monday } from "./schedule";
import { SharedWeek,type SharedWeekProps } from "./shared-week";
export type {SharedWeekProps,TeamMeeting,WeekFilters} from "./shared-week"

const local = localClock(config.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone);
// A fixed clock face, independent of skipped/repeated hours on the selected date.
const noon = Date.UTC(2026,0,15,12);
const midnight = noon-local(noon).minute*60_000;
const hourLabels = Array.from({length:24},(_,hour) => time(new Date(midnight+hour*3_600_000).toISOString()));

export interface TeamMember {
  id: string;
  label: string;
  /** Days grouped in the house time zone. Only offer free starts that fit the duration. */
  days: readonly (SlotDay & { events: readonly { start: string; kind: "meeting" | "focus"; label?: string }[] })[];
}
export interface TeamFilters { date: string; hidden: string[]; person: string }
export interface TeamCalendarProps {
  /** Each member name opens their page. */
  rowHref?: (row: TeamMember) => string;
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  /** Open a booking route for the chosen slot. */
  onNew?: (member: string, instant: string) => void;
  /** Keep the day and visible members in the address. */
  filters?: TeamFilters;
  /** Receive the updated view for Back. */
  onFiltersChange?: (next: TeamFilters) => void;
  label: string;
  members: readonly TeamMember[];
  duration: number;
  day?: string;
  onBook: (member: string, instant: string) => void | Promise<void>;
  onCancel: (member: string, instant: string) => void | Promise<void>;
  className?: string;
}

export function TeamCalendar(props:TeamCalendarProps|SharedWeekProps){
 return "onMeet" in props?<SharedWeek {...props}/>:<IndividualWeek {...props}/>
}
function IndividualWeek({ rowHref, filters, onFiltersChange, onNew, label, members, duration, day = today(), onBook, onCancel, className }: TeamCalendarProps) {
  const say = words.work.planning.team;
  const [{ date, hidden, person: mobile }, update] = useBlockFilters<TeamFilters>({ date: day, hidden: [], person: "" }, filters, onFiltersChange);
  const from = monday(date);
  const [choice,setChoice] = useState<{ id: string; instant: string }>();
  const [busy,setBusy] = useState(false);
  const now = local(useNow());
  const active = members.find(member => member.id === mobile) ?? members[0];
  const shown = members.filter(member => !hidden.includes(member.id));
  const dates = Array.from({ length: 7 }, (_,i) => addDays(from,i));
  const columns = members.map(member => {
    const entry = member.days.find(item => item.date === date);
    const items = [
      ...(entry?.events ?? []).map(event => ({start:event.start, label:event.label ?? say[event.kind]})),
      ...(entry?.slots ?? []).map(start => ({start,label:null})),
    ].filter(item => Number.isFinite(Date.parse(item.start))).sort((a,b) => Date.parse(a.start)-Date.parse(b.start))
      .map(item => ({...item,hour:Math.floor(local(Date.parse(item.start)).minute/60)}));
    return {member, items, visibility:cn(member !== active && "@max-lg:hidden",hidden.includes(member.id) && "@lg:hidden")};
  });
  const hours = columns.flatMap(col => col.items.map(item => item.hour));
  const first = Math.min(9,...hours);
  const last = Math.max(17,...hours);
  const jump = (next:string) => { update({ date: next }); setChoice(undefined); };
  const move = { onPrevious: () => jump(addDays(date,-7)), onNext: () => jump(addDays(date,7)), onToday: () => jump(day) };
  const keys = useCalendarKeys(move);

  async function book(id:string,instant:string) {
    setBusy(true);
    try {
      await onBook(id,instant);
      setChoice(undefined);
      toast(say.booked, { action: { label: words.confirm.undo, onClick: async () => {
        try { await onCancel(id,instant); toast(words.confirm.undone); }
        catch { toast.error(words.confirm.failed); }
      } } });
    } catch { toast.error(words.blocks.slots.gone); }
    finally { setBusy(false); }
  }

  return (
    <section className={cn("@container flex w-full min-w-0 flex-col gap-3 text-body text-ink",className)} aria-label={label} onKeyDown={keys}>
      <CalendarBar label={label} period={formatPeriod({ from, to: dates[6] },day)} canToday={date !== day} {...move} />
      <div className="hidden gap-2 @lg:grid @lg:grid-cols-7">
        {dates.map(d => <button type="button" key={d} aria-pressed={date === d} onClick={() => jump(d)}
          className="min-h-11 rounded-xl outline-none hover:bg-fill-hover focus-visible:ring-1 focus-visible:ring-brand aria-pressed:bg-card aria-pressed:text-brand aria-pressed:inset-ring aria-pressed:inset-ring-brand">
          {weekday(d)} {num(Number(d.slice(-2)))}
        </button>)}
      </div>
      <div className="grid gap-2 @lg:hidden [&_.form-line]:min-h-11!">
        <Select aria-label={label} value={date} onValueChange={jump} options={dates.map(d => ({value:d,label:`${weekday(d)} · ${dayMonth(d)}`}))} />
        {active && <Select aria-label={say.people} value={active.id} onValueChange={id => {update({ person: id }); setChoice(undefined);}} options={members.map(member => ({value:member.id,label:member.label}))} />}
      </div>
      <div role="group" aria-label={say.people} className="hidden flex-wrap gap-x-5 @lg:flex">
        {members.map(member => <Checkbox key={member.id} className="min-h-11 items-center!" checked={shown.includes(member)} label={member.label}
          onCheckedChange={on => update({ hidden: on ? hidden.filter(id => id !== member.id) : [...hidden,member.id] })} />)}
      </div>
      {!members.length ? <p>{say.empty}</p> : <SideScroll className="rounded-(--r-card) bg-card shadow-(--shadow-surface)" aria-label={say.choose}>
        <table className="w-full text-left">
          <thead><tr><th className="sticky left-0 w-20 bg-card px-3 py-3 text-xs font-normal whitespace-nowrap text-ink-secondary">{minutes(duration)}</th>
            {columns.map(({member,visibility,items}) => <th key={member.id} className={cn("min-w-36 px-3 py-3 font-medium",visibility)}>{rowHref ? <RecordLink to={rowHref(member)} className="hover:underline">{member.label}</RecordLink> : member.label}
              <span className="ml-2 text-xs font-normal text-ink-secondary">{say.free} · {num(items.filter(item => item.label === null).length)}</span></th>)}
            {!shown.length && <th className="hidden font-normal @lg:table-cell">{say.empty}</th>}
          </tr></thead>
          <tbody className={cn(!shown.length && "@lg:hidden")}>{Array.from({length:last-first+1},(_,i) => {
            const hour = first+i;
            const live = now.date === date && Math.floor(now.minute/60) === hour;
            return <tr key={hour} className="relative h-14 border-t border-hairline">
              <th scope="row" className="sticky left-0 z-1 bg-card px-3 text-xs font-normal whitespace-nowrap text-ink-secondary tabular-nums">
                {hourLabels[hour]}
                {live && <span className="pointer-events-none absolute right-0 size-2 -translate-y-1/2 rounded-full bg-brand" style={{top:`${now.minute%60/60*100}%`}} />}
              </th>
              {columns.map(({member,items,visibility}) => <td key={member.id} className={cn("relative space-y-1 border-l border-hairline p-1.5",visibility)}>
                {items.filter(item => item.hour === hour).map(({start,label},j) => {
                  const selected = member.id === choice?.id && choice.instant === start;
                  return label !== null ? <p key={j} className="relative z-1 rounded-lg bg-surface-sunken px-3 py-2 text-xs wrap-anywhere">{label} · {time(start)}</p> :
                    <div key={j} className="space-y-1">
                      <button type="button" className="min-h-11 w-full rounded-lg border border-dashed border-dash text-brand outline-none hover:bg-fill-hover focus-visible:ring-1 focus-visible:ring-brand aria-pressed:border-brand @lg:min-h-9"
                        disabled={busy} aria-pressed={selected} aria-label={`${member.label}, ${say.free}, ${time(start)}`} onClick={() => onNew ? onNew(member.id,start) : setChoice(selected ? undefined : {id:member.id,instant:start})}><span className="relative z-1 rounded bg-card px-2">{say.free} · {time(start)}</span></button>
                      {selected && <Button disabled={busy} className="w-full max-sm:min-h-11!" size="sm" onClick={() => book(member.id,start)}>{say.book}</Button>}
                    </div>;
                })}
                {live && <span className="pointer-events-none absolute inset-x-0 h-px bg-brand" style={{top:`${now.minute%60/60*100}%`}} />}
              </td>)}
            </tr>;
          })}</tbody>
        </table>
      </SideScroll>}
    </section>
  );
}
