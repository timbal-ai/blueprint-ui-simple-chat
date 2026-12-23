import { useState } from "react";

import { toast } from "@/house/controls/toast";
import { day as dayText, longDay, minutes, num, time, today as todayOf, weekday } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";

export interface SlotDay {
  /** YYYY-MM-DD. */
  date: string;
  /** Free starts, as instants, in order. None and the day cannot be picked. */
  slots: readonly string[];
}

export interface SlotPickerProps {
  label: string;
  days: readonly SlotDay[];
  /** How long it takes, in minutes. */
  duration: number;
  /** Books it. A rejection keeps the choice open, saying the hour is gone. */
  onBook: (slot: string) => void | Promise<void>;
  /** The button, named for the act: "Book visit". */
  bookLabel?: string;
  today?: string;
  className?: string;
}

const CHOICE = "outline-none transition-colors duration-(--duration-quick) focus-visible:shadow-(--shadow-focus) disabled:pointer-events-none disabled:text-ink-disabled";

export function SlotTimes({day,chosen,busy,onPick,format=time,className}:{
  day:SlotDay;chosen?:string;busy?:boolean;onPick:(instant:string)=>void;format?:(instant:string)=>string;className?:string
}){
 return <div role="group" aria-label={longDay(day.date)} className={cn("grid grid-cols-3 gap-2 @md:grid-cols-5",className)}>
 {day.slots.map(start=><button key={start} type="button" aria-pressed={start===chosen} disabled={busy} onClick={()=>onPick(start)}
 className={cn(CHOICE,"min-h-9 rounded-full text-body tabular-nums inset-ring max-sm:min-h-11 pointer-coarse:min-h-11",start===chosen?"bg-brand-tint text-ink inset-ring-brand":"bg-card text-ink inset-ring-hairline hover:bg-fill-hover")}>{format(start)}</button>)}
 </div>
}

/**
 * Pick a day and an hour that are really free: the days in a row, with how
 * many hours each has left, and the hours of the one picked. It opens on the
 * first day with room, and books only from its button, which repeats the
 * choice in words.
 */
export function SlotPicker({ label, days, duration, onBook, bookLabel = words.blocks.slots.book, today = todayOf(), className }: SlotPickerProps) {
  const [picked, setPicked] = useState<string>();
  const [slot, setSlot] = useState<string>();
  const [busy, setBusy] = useState(false);
  const shown = days.find((day) => day.date === picked && day.slots.length) ?? days.find((day) => day.slots.length);
  const chosen = slot && shown?.slots.includes(slot) ? slot : undefined;

  async function book() {
    if (!chosen || busy) return;
    setBusy(true);
    try {
      await onBook(chosen);
      setSlot(undefined);
    } catch {
      toast.error(words.blocks.slots.gone);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label={label} className={cn("@container flex min-w-0 flex-col gap-4 rounded-(--r-card) bg-card p-4 shadow-(--shadow-surface)", className)}>
      <div role="group" aria-label={words.blocks.slots.day} className="grid grid-cols-4 gap-1.5 @md:grid-cols-7">
        {days.map((day) => {
          const on = day === shown;
          return (
            <button
              key={day.date}
              type="button"
              aria-pressed={on}
              aria-label={`${longDay(day.date)}, ${words.blocks.slots.free(day.slots.length)}`}
              disabled={!day.slots.length || busy}
              onClick={() => { setPicked(day.date); setSlot(undefined); }}
              className={cn(CHOICE, "flex flex-col items-center rounded-xl px-1 py-2 text-ink", on ? "bg-brand-tint inset-ring inset-ring-brand" : "hover:bg-fill-hover")}
            >
              <span className="text-xs text-ink-secondary">{day.date === today ? words.time.today : weekday(day.date)}</span>
              <span className="text-heading font-medium tabular-nums">{num(Number(day.date.slice(8)))}</span>
            </button>
          );
        })}
      </div>
      {shown ? (
        <SlotTimes day={shown} chosen={chosen} busy={busy} onPick={setSlot}/>
      ) : (
        <p className="text-body text-ink-secondary">{words.blocks.slots.none}</p>
      )}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3">
        <p aria-live="polite" className="text-body text-ink-secondary">
          {chosen && shown ? words.blocks.slots.chosen(dayText(shown.date), time(chosen), minutes(duration)) : minutes(duration)}
        </p>
        <Button size="sm" variant="primary" disabled={!chosen} loading={busy} onClick={() => void book()}>{bookLabel}</Button>
      </div>
    </section>
  );
}
