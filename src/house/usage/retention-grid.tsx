import { Figure } from "./figure";
import { useState } from "react";
import { dayMonthYear, dayMonth, daysBetween, monthName, num, pct } from "@/house/format";
import { SegmentedControl } from "@/house/controls/segmented-control";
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
  initialCell,
  monthly = false,
  ...props
}: FigureProps & {
  members: readonly CohortMember[];
  weeks: number;
  through: string;
  initialCell?: string;
  monthly?: boolean;
}) {
  const { retention: say, common } = words.work.usage;
  const [plan, setPlan] = useState("");
  const [picked, pick] = useState("");
  const plans = [...new Set(members.map((member) => member.plan))];
  const intake = monthly ? monthName : dayMonth;
  const rows = cohorts(members, plans.includes(plan) ? plan : "", monthly).map(([date, group]) => ({
    date,
    group,
    cells: Array.from({ length: weeks }, (_, i) => {
      const week = i + 1;
      const people = group.filter((member) => member.returned.includes(week) && daysBetween(member.joined, through) >= week * 7);
      const incomplete = group.some((member) => daysBetween(member.joined, through) < week * 7 + 6);
      const label = `${intake(date)} · ${say.week} ${num(week)}`;
      return { group, id: `${date}/${week}`, label, people, incomplete, size: group.length, share: people.length / group.length };
    }),
  }));
  const cells = rows.flatMap((row) => row.cells);
  const selectable = cells;
  const selected = selectable.find((cell) => cell.id === (picked || initialCell)) ?? selectable[0];
  return (
    <Figure {...props} action={<span className="text-xs text-ink-secondary">{dayMonthYear(through)}</span>}>
      {!cells.length ? (
        common.none
      ) : (
        <>
          <div className="grid gap-5 @4xl:grid-cols-5">
            <div className="min-w-0 @4xl:col-span-3">
              <SegmentedControl
                aria-label={say.plan}
                value={plan}
                onValueChange={setPlan}
                className="mb-3 max-sm:h-13 max-sm:*:min-h-11 max-sm:*:px-2"
                options={[{ label: common.all, value: "" }, ...plans.map((value) => ({ value, label: value }))]}
              />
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
                        <th className="sticky left-0 z-1 min-w-24 bg-card text-left text-sm font-medium">
                          {intake(row.date)}
                          <span className="block text-xs text-ink-secondary">{num(row.group.length)}</span>
                        </th>
                        {row.cells.map((cell, c) => (
                          <td key={cell.id} className="min-w-18">
                            {
                              <button
                                type="button"
                                tabIndex={cell === selected ? 0 : -1}
                                data-cell={cell.id}
                                aria-pressed={cell === selected}
                                aria-label={`${cell.label}, ${pct(cell.share)} ${cell.incomplete ? say.incomplete : ""}`}
                                onClick={() => pick(cell.id)}
                                onPointerEnter={() => pick(cell.id)}
                                onFocus={() => pick(cell.id)}
                                onKeyDown={(event) => {
                                  const next: Record<string, typeof cell | undefined> = {
                                    ArrowRight: row.cells[c + 1],
                                    ArrowLeft: row.cells[c - 1],
                                    ArrowDown: rows[r + 1]?.cells[c],
                                    ArrowUp: rows[r - 1]?.cells[c],
                                    Home: selectable[0],
                                    End: selectable.at(-1),
                                    Escape: selectable[0],
                                  };
                                  if (!Object.hasOwn(next, event.key)) return;
                                  event.preventDefault();
                                  event.stopPropagation();
                                  const target = next[event.key];
                                  if (!target) return;
                                  event.currentTarget
                                    .closest("table")
                                    ?.querySelector<HTMLButtonElement>(`[data-cell="${target.id}"]`)
                                    ?.focus();
                                }}
                                style={{
                                  background: `color-mix(in srgb, var(--chart-1) ${cell.incomplete ? 0 : cell.share * 44}%, var(--card))`,
                                }}
                                className={cn(
                                  "relative min-h-11 w-full rounded-lg outline-none hover:bg-fill-hover focus-visible:shadow-(--shadow-focus)",
                                  cell.incomplete && "border border-dashed border-dash",
                                  cell === selected && "inset-ring inset-ring-brand",
                                )}
                              >
                                {pct(cell.share)}
                                {cell.incomplete && <span className="block text-xs text-ink-secondary">{say.incomplete}</span>}
                              </button>
                            }
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </SideScroll>
              {cells.some((cell) => cell.incomplete) && (
                <p className="mt-2 text-xs text-ink-secondary">{words.work.usage.reports.partial}</p>
              )}
            </div>
            {selected && (
              <div aria-live="polite" className="space-y-4 rounded-xl bg-surface-sunken p-4 @4xl:col-span-2">
                <p className="text-heading font-medium">
                  {selected.label} · {plan || common.all}
                </p>
                <div className="flex items-center gap-4">
                  <span className="text-display font-medium">{pct(selected.share)}</span>
                  <span className="text-ink-secondary">
                    {say.retained} · {num(selected.people.length)} / {num(selected.size)}
                    {selected.incomplete && ` · ${say.incomplete}`}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1" aria-hidden>
                  {selected.group.slice(0, 200).map((_, i) => (
                    <i
                      key={i}
                      className={cn(
                        "size-3 rounded-sm",
                        i < Math.round(selected.share * Math.min(200, selected.size)) ? "bg-brand" : "bg-fill",
                      )}
                    />
                  ))}
                </div>
                {plans.map((name) => {
                  const count = selected.group.filter((m) => m.plan === name).length;
                  const back = selected.people.filter((m) => m.plan === name).length;
                  return count ? (
                    <p key={name} className="flex justify-between gap-2 border-t border-hairline pt-2">
                      {name}
                      <span>
                        {num(back)} / {num(count)} · {pct(back / count)}
                      </span>
                    </p>
                  ) : null;
                })}
              </div>
            )}
          </div>
          {selected && !selected.incomplete && (
            <div className="grid gap-4 @3xl:grid-cols-5">
              {[selected.people, selected.group.filter((m) => !selected.people.includes(m))].map((members, i) => (
                <div key={i} className={cn("rounded-xl bg-surface-sunken p-4", i ? "@3xl:col-span-3" : "@3xl:col-span-2")}>
                  <p className="mb-3 text-heading font-medium">
                    {i ? words.work.usage.reports.absent : say.retained} · {num(members.length)}
                  </p>
                  <ul className={cn("grid gap-x-4 gap-y-2 @lg:grid-cols-2", i && "@4xl:grid-cols-3")}>
                    {members.map((m, j) => (
                      <li className="flex justify-between gap-2 text-xs" key={j}>
                        <span className="text-sm font-medium">{m.name}</span>
                        <span className="text-ink-secondary">{m.plan}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </Figure>
  );
}
