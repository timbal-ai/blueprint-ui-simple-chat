import { useState } from "react";

import { SAMPLE_STATES, sampleStateHint, sampleStateLabel, type SampleState } from "../sample-states";
import { day, weekday } from "@/house/format";
import { Panel } from "@/house/layout/panel";
import { StateTile } from "@/house/state/state-tile";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";

const DAYS = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"];

/** Each person's timesheet, a day each: `null` is a day off. Draft days are planned, not worked yet. */
const SHEET: { person: string; days: (SampleState | null)[] }[] = [
  { person: "Mara Ellison", days: ["done", "done", "open", "draft", "draft"] },
  { person: "Tomas Reyes", days: ["done", "late", "open", "draft", null] },
  { person: "Ines Varga", days: [null, "waiting", "open", "draft", "draft"] },
  { person: "Jun Park", days: ["late", "waiting", "open", null, "draft"] },
];

const wordOf = (state: SampleState | null) => (state ? sampleStateLabel(state) : "Day off");

/**
 * A week of timesheets, people by days: every state as a raised day cell,
 * a free day in the quiet fill, planned days striped. A cell is a button:
 * the chosen one is ringed and said in words under the grid. On a phone the
 * cells keep their colour and drop their word; the legend says them.
 */
export default function StateTileSample() {
  const [picked, setPicked] = useState({ row: 3, column: 0 });
  const chosen = SHEET[picked.row];
  const state = chosen.days[picked.column];

  return (
    <Panel title="Timesheets, week of Dec 14" className="mx-auto w-full max-w-3xl">
      <div className="flex flex-col gap-4 px-4 pb-4">
        <div role="group" aria-label="Timesheets by person and day" className="grid grid-cols-6 items-center gap-1.5">
          <span />
          {DAYS.map((date) => (
            <span key={date} className="flex flex-col items-center text-xs text-ink-tertiary @2xl/page:flex-row @2xl/page:justify-center @2xl/page:gap-1">
              <span>{weekday(date)}</span>
              <span className="tabular-nums">{date.slice(8)}</span>
            </span>
          ))}
          {SHEET.map((sheet, row) => (
            <div key={sheet.person} className="contents">
              <span className="flex min-w-0 items-center gap-2">
                <Avatar name={sheet.person} size="xs" />
                <span className="hidden truncate text-sm text-ink @2xl/page:inline">{sheet.person}</span>
              </span>
              {sheet.days.map((cell, column) => {
                const on = picked.row === row && picked.column === column;
                return (
                  <StateTile
                    key={DAYS[column]}
                    state={cell}
                    planned={cell === "draft"}
                    aria-label={`${sheet.person}, ${day(DAYS[column])}: ${wordOf(cell)}`}
                    aria-pressed={on}
                    onClick={() => setPicked({ row, column })}
                    className={cn("flex h-9 min-w-0 items-center justify-center text-xs font-medium", on && "ring-2 ring-ink")}
                  >
                    {cell ? <span className="hidden truncate px-1 @2xl/page:inline">{wordOf(cell)}</span> : null}
                  </StateTile>
                );
              })}
            </div>
          ))}
        </div>
        <p aria-live="polite" className="text-sm text-ink-secondary">
          <span className="text-ink">{chosen.person}</span> · {day(DAYS[picked.column])} · {wordOf(state)}
          {state && sampleStateHint(state) ? `: ${sampleStateHint(state)?.toLowerCase()}` : null}
        </p>
        <ul aria-label="Legend" className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-secondary">
          {SAMPLE_STATES.map((key) => (
            <li key={key} className="flex items-center gap-1.5">
              <StateTile state={key} planned={key === "draft"} className="h-4 w-6 rounded-sm" />
              {sampleStateLabel(key)}
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <StateTile className="h-4 w-6 rounded-sm" />
            Day off
          </li>
        </ul>
      </div>
    </Panel>
  );
}
