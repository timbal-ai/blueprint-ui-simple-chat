import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { longDay, num } from "@/house/format";
import { words } from "@/house/locale";
import { GraduationCap, Check } from "@/house/icons";
import { Avatar } from "@/stacks/ui/avatar";
import { confirmWrite } from "./capacity";
import { PlanningFrame } from "./planning-frame";
import { eligibility, range, type Substitute } from "./roster";
export type { Substitute } from "./roster";
export interface SubstituteCoverageProps {
  label: string;
  date: string;
  lesson: string;
  subject: string;
  reason: string;
  start: number;
  end: number;
  teachers: readonly Substitute[];
  onAssign: (id: string) => void | Promise<void>;
}
export function SubstituteCoverage({
  label,
  date,
  lesson,
  subject,
  reason,
  start,
  end,
  teachers,
  onAssign,
}: SubstituteCoverageProps) {
  const { cover: t, team, calendar: c } = words.work.planning;
  const mark = (ok: boolean) => (
    <span
      aria-hidden
      className={
        ok
          ? "grid size-4 place-items-center rounded-full bg-ink text-card"
          : "size-4 rounded-full border border-ink-tertiary"
      }
    >
      {ok && <Check className="size-3" />}
    </span>
  );
  const [selected, pick] = useState<string>(),
    [assigned, set] = useState<string>();
  const rows = teachers.map((person) => ({ person, ...eligibility(person, subject, start, end) }));
  const active = rows.find((r) => r.person.id === (assigned ?? selected)) ?? rows.find((r) => r.eligible) ?? rows[0];
  const span = range(start, end);
  const hours = Array.from({ length: Math.max(4, end - start + 2) }, (_, i) => Math.max(0, start - 2) + i);
  return (
    <PlanningFrame
      label={label}
      icon={<GraduationCap />}
      attention={!assigned}
      detail={longDay(date)}
      status={assigned ? `${t.covered} · ${active?.person.name}` : t.needed}
    >
      <div className="rounded-xl bg-surface-sunken p-4">
        <h4 className="text-heading font-medium">
          {lesson} <span className="text-body font-normal text-ink-secondary">· {subject}</span>
        </h4>
        <p className="mt-1 text-body text-ink-secondary">
          <span className="text-figure font-medium text-ink tabular-nums">
            {num(start)}:00 – {num(end)}:00
          </span>{" "}
          · {reason}
        </p>
      </div>
      <h4 className="text-heading font-medium">{t.compare}</h4>
      <div className="grid gap-3 @2xl:grid-cols-3">
        {rows.map(({ person, eligible, qualified, busy }) => (
          <button
            key={person.id}
            type="button"
            aria-pressed={person === active.person}
            disabled={!!assigned}
            onClick={() => pick(person.id)}
            className="space-y-2 rounded-xl bg-surface-sunken p-3 text-left text-xs outline-none hover:bg-fill-hover focus-visible:ring-1 focus-visible:ring-brand aria-pressed:inset-ring aria-pressed:inset-ring-brand"
          >
            <span className="flex items-center gap-2">
              <Avatar size="sm" name={person.name} />
              <span>
                <span className="text-sm font-medium">{person.name}</span>
                <span className="block text-ink-secondary">{eligible ? t.eligible : t.no}</span>
              </span>
            </span>
            <span className="flex items-center gap-2">
              {mark(qualified)} {t.subject} · {person.subjects.join(", ")}
            </span>
            <span className="flex items-center gap-2">
              {mark(!busy)} {busy ? busy.label : team.free} · {span}
            </span>
            <span className="flex flex-wrap gap-1 pt-1">
              {hours.map((h) => {
                const occupied = person.lessons.some((l) => l.start < h + 1 && l.end > h);
                return (
                  <span
                    className="min-w-12 flex-1 rounded-lg bg-card py-1 text-center data-[busy=true]:bg-fill data-[target=true]:inset-ring data-[target=true]:inset-ring-ink"
                    key={h}
                    data-busy={occupied}
                    data-target={h >= start && h < end}
                  >
                    {range(h, h + 1)}
                    <br />
                    {occupied ? t.class : team.free}
                  </span>
                );
              })}
            </span>
          </button>
        ))}
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4 text-xs">
        {active
          ? assigned
            ? `${lesson} · ${span}`
            : active.busy
              ? c.clash(active.person.name, active.busy.label)
              : active.qualified
                ? c.can(active.person.name, subject)
                : c.missing(active.person.name, subject)
          : team.none}
        {!assigned && active && (
          <ConfirmButton
            key={active.person.id}
            disabled={!active.eligible}
            title={`${t.assign} · ${active.person.name}?`}
            description={`${lesson} · ${span}`}
            act={t.assign}
            onConfirm={() =>
              confirmWrite(async () => {
                await onAssign(active.person.id);
                set(active.person.id);
              })
            }
          />
        )}
      </footer>
    </PlanningFrame>
  );
}
