import { ChartCard } from "@/house/charts/chart-card";
import { useState } from "react";
import { dayMonth, daysBetween, num, pct } from "@/house/format";
import { FilterSelect } from "@/house/layout/filter-select";
import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { cohorts, type CohortMember } from "./analysis";
import type { FigureProps } from "./figure";

export type { CohortMember } from "./analysis";

/** Week 1 starts seven days after joining. `through` is the last complete day. */
export function RetentionGrid({
  members,
  weeks,
  through,
  ...props
}: FigureProps & {
  members: readonly CohortMember[];
  weeks: number;
  through: string;
}) {
  const { retention: say, common } = words.work.usage;
  const [plan, setPlan] = useState("");
  const [picked, pick] = useState("");
  const plans = [...new Set(members.map((member) => member.plan))];
  const rows = cohorts(members, plans.includes(plan) ? plan : "").map(([date, group]) => ({
    date,
    group,
    cells: Array.from({ length: weeks }, (_, i) => {
      const week = i + 1;
      const people = group.filter((member) => member.returned.includes(week));
      const incomplete = daysBetween(date, through) < week * 7 + 6;
      const label = `${dayMonth(date)} · ${say.week} ${num(week)}`;
      return { id: `${date}/${week}`, label, people, incomplete, size: group.length, share: people.length / group.length };
    }),
  }));
  const cells = rows.flatMap((row) => row.cells);
  const complete = cells.filter(cell => !cell.incomplete);
  const selected = complete.find(cell => cell.id === picked) ?? complete[0];
  return (
    <ChartCard
      title={props.label} className={props.className}
      figure={selected && pct(selected.share)} caption={selected?.label}
      actions={
        <FilterSelect
          className="max-sm:*:min-h-11"
          label={say.plan}
          all={{ value: "", label: common.all }}
          value={plan}
          onValueChange={setPlan}
          options={plans.map((value) => ({ value, label: value }))}
        />
      }
    >
      {!cells.length ? (
        common.none
      ) : (
        <>
          <SideScroll aria-label={props.label}>
            <table className="w-full border-separate border-spacing-1 text-center">
              <thead className="text-xs text-ink-secondary">
                <tr>
                  <th className="sticky left-0 bg-card text-left font-medium">{say.start}</th>
                  {rows[0].cells.map((cell, i) => (
                    <th key={cell.id} className="font-normal">
                      {say.week} {num(i + 1)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, r) => (
                  <tr key={row.date}>
                    <th className="sticky left-0 z-1 min-w-16 bg-card text-left font-normal">
                      {dayMonth(row.date)}
                      <span className="block text-xs text-ink-secondary">{num(row.group.length)}</span>
                    </th>
                    {row.cells.map((cell, c) => (
                      <td key={cell.id} className="min-w-15">
                        {cell.incomplete ? (
                          <span aria-label={say.incomplete} className="text-ink-secondary">
                            ···
                          </span>
                        ) : (
                          <button
                            type="button"
                            tabIndex={cell === selected ? 0 : -1}
                            data-cell={cell.id}
                            aria-pressed={cell === selected}
                            aria-label={`${cell.label}, ${pct(cell.share)}`}
                            onClick={() => pick(cell.id)}
                            onPointerEnter={() => pick(cell.id)}
                            onFocus={() => pick(cell.id)}
                            onKeyDown={event => {
                              const next: Record<string, typeof cell | undefined> = {
                                ArrowRight: row.cells[c + 1], ArrowLeft: row.cells[c - 1],
                                ArrowDown: rows[r + 1]?.cells[c], ArrowUp: rows[r - 1]?.cells[c],
                                Home: complete[0], End: complete.at(-1), Escape: complete[0],
                              };
                              if (!Object.hasOwn(next, event.key)) return;
                              event.preventDefault();
                              event.stopPropagation();
                              const target = next[event.key];
                              if (!target || target.incomplete) return;
                              event.currentTarget.closest("table")?.querySelector<HTMLButtonElement>(`[data-cell="${target.id}"]`)?.focus();
                            }}
                            style={{ background: `color-mix(in srgb, var(--chart-1) ${cell.share * 25}%, var(--card))` }}
                            className={cn(
                              "relative min-h-11 w-full rounded-lg outline-none hover:bg-fill-hover focus-visible:shadow-(--shadow-focus)",
                              cell === selected && "inset-ring inset-ring-brand",
                            )}
                          >
                            {pct(cell.share)}
                            <span aria-hidden className="absolute inset-x-2 bottom-1.5 h-1 rounded-full bg-fill">
                              <span className="chart-widen block h-full rounded-full bg-brand" style={{ width: `${cell.share * 100}%` }} />
                            </span>
                          </button>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </SideScroll>
          {cells.some((cell) => cell.incomplete) && <p className="text-right text-xs text-ink-secondary">··· {say.incomplete}</p>}
          {selected && (
            <div aria-live="polite" className="mt-4 border-t border-hairline pt-3">
              <p className="flex flex-wrap justify-between gap-1 font-medium">
                <span>
                  {say.retained} {num(selected.people.length)}/{num(selected.size)}
                </span>
              </p>
              <ul className="mt-2 grid gap-2 @md:grid-cols-3">
                {selected.people.map((person, i) => (
                  <li key={i}>
                    {person.name} <span className="text-xs text-ink-secondary">{person.plan}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </ChartCard>
  );
}
