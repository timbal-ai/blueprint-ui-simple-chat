import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Input } from "@/stacks/ui/input";
import { seatBalance, type Seating } from "./capacity";

export type { Seating } from "./capacity";
export interface RoomLayoutCapacityProps {
  label: string;
  layouts: readonly Seating[];
  initialGuests: number;
  onPreview?: (layout: string, guests: number) => void;
  className?: string;
}

export function RoomLayoutCapacity({ label, layouts, initialGuests, onPreview, className }: RoomLayoutCapacityProps) {
  const say = words.work.planning.room;
  const [input,setInput] = useState(String(initialGuests));
  const [choice,setChoice] = useState(layouts[0]?.id);
  const active = layouts.find(layout => layout.id === choice) ?? layouts[0];
  const guests = Number(input);
  const valid = /^\d+$/.test(input) && Number.isSafeInteger(guests);
  if (!active) return <p className="text-body text-ink-secondary">{say.empty}</p>;
  const { capacity } = seatBalance(active,guests);
  const widest = Math.max(1,...active.rows);
  return (
    <section aria-label={label} className={cn("w-full min-w-0 rounded-(--r-card) bg-card text-body text-ink shadow-(--shadow-surface)",className)}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline p-4">
        <h3 className="text-heading font-medium">{label}</h3>
        <Input className="max-w-36" aria-label={say.count} suffix={say.count} inputMode="numeric" value={input} error={valid ? undefined : say.invalid}
          onValueChange={text => { setInput(text); if (/^\d+$/.test(text) && Number.isSafeInteger(Number(text))) onPreview?.(active.id,Number(text)); }} />
      </header>
      <div className="flex flex-col items-center gap-5 p-4">
        <SegmentedControl aria-label={say.layout} options={layouts.map(layout => ({ value: layout.id,label: layout.label }))} value={active.id}
          onValueChange={id => { setChoice(id); if (valid) onPreview?.(id,guests); }} />
        {capacity > 0 && <div aria-hidden className="flex w-full max-w-64 flex-col items-center gap-1.5">
          <div className="mb-2 h-1 w-2/3 rounded-full bg-fill" />
          {active.rows.map((count,r) => {
            const prior = active.rows.slice(0,r).reduce((n,seats) => n+seats,0);
            return <div key={r} className="flex justify-center gap-1.5" style={{ width: `${count/widest*100}%` }}>
              {Array.from({ length: count },(_,i) => <span key={i} className={cn("aspect-square min-w-0 max-w-5 flex-1 rounded-sm",i === Math.ceil(count/2) && "ml-3",valid && prior+i < guests ? "bg-ink-secondary" : "inset-ring inset-ring-dash")} />)}
            </div>;
          })}
        </div>}
      </div>
      <ul aria-live="polite" className="divide-y divide-hairline border-t border-hairline px-4">
        {layouts.map(layout => {
          const balance = seatBalance(layout,guests);
          return <li key={layout.id} className="flex flex-wrap items-center justify-between gap-2 py-3 tabular-nums">
            <div><p className={layout === active ? "font-medium" : "text-ink-secondary"}>{layout.label}</p>
              <p className="text-xs text-ink-secondary">{say.seats} · {num(balance.capacity)}</p></div>
            {valid && <p className={balance.remaining < 0 ? "text-destructive" : "text-ink"}>{balance.remaining ? `${balance.remaining < 0 ? say.short : say.spare} · ${num(Math.abs(balance.remaining))}` : say.exact}</p>}
          </li>;
        })}
      </ul>
    </section>
  );
}
