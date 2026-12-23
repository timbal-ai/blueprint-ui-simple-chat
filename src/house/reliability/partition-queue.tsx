import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { dayMonthYear, num, today as todayOf } from "@/house/format";
import { Panel, PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import type { Period, PeriodBounds } from "@/house/time/period";
import { PeriodPicker } from "@/house/time/period-picker";
import { Checkbox } from "@/stacks/ui/checkbox";
import "@/styles/reliability-actions.css";
import { commit } from "./commit";
import { partitions } from "./repair";

export interface PartitionQueueProps {
  label: string;
  /** ISO calendar dates; provide the complete inventory of gaps within bounds. */
  missing: readonly string[];
  bounds: PeriodBounds;
  initial: Period;
  onQueue: (dates: string[]) => void | Promise<void>;
  className?: string;
}

export function PartitionQueue({ label, missing, bounds, initial, onQueue, className }: PartitionQueueProps) {
  const t = words.work.reliability.jobs;
  const [range, pick] = useState(initial);
  const [skip, exclude] = useState<string[]>([]);
  const gaps = partitions(missing, range);
  const jobs = gaps.filter(date => !skip.includes(date));
  return (
    <Panel title={label} className={className} bodyClassName="reliability-actions gap-3 px-4 pb-4 text-body text-ink">
      <div>
        <PeriodPicker value={range} presets={[]} bounds={bounds} today={todayOf()} onChange={pick} />
      </div>
      {!gaps.length ? <PanelEmpty>{t.none}</PanelEmpty> : (
        <ul className="divide-y divide-hairline">
          {gaps.map(date => (
            <li key={date} className="flex min-h-11 items-center">
              <Checkbox className="w-full py-3" label={dayMonthYear(date)} checked={!skip.includes(date)}
                onCheckedChange={checked => exclude(checked ? skip.filter(day => day !== date) : [...skip,date])} />
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span aria-live="polite">{t.count} · {num(jobs.length)}</span>
        <ConfirmButton disabled={!jobs.length} act={t.queue} title={t.ask(num(jobs.length), label)} onConfirm={() => commit(() => onQueue(jobs))}>
          <p className="text-body">{jobs.map(dayMonthYear).join(" · ")}</p>
        </ConfirmButton>
      </div>
    </Panel>
  );
}
