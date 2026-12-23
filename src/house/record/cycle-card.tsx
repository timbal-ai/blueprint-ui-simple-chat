import { motion, useReducedMotion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { ChartWash } from "@/house/charts/chart-fill";
import { addDays, dayMonth, num, pct, today as todayOf } from "@/house/format";
import { Clock } from "@/house/icons";
import { words } from "@/house/locale";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { recordFace } from "./record-actions";
import { cycleProgress, type WorkDay } from "./record-metrics";

export type { WorkDay };
export interface CycleCardProps {
  label: string;
  start: string;
  end: string;
  today?: string;
  /** Daily snapshots in sequence, beginning on start. */
  history: readonly WorkDay[];
  badge?: string;
  footer?: ReactNode;
  size?: "md" | "lg";
  className?: string;
}

export function CycleCard({ label, start, end, today = todayOf(), history, badge, footer, size, className }: CycleCardProps) {
  const t = words.parts.datagrid.cycle;
  const [cursor, setCursor] = useState<number>();
  const reduce = useReducedMotion();
  const wash = useId();
  const { days, duration, index, status, left } = cycleProgress(start, end, today, history);
  const active = Math.min(index, cursor ?? index);
  const point = days[active];
  const date = addDays(start, active);
  const peak = Math.max(1, ...days.flatMap(d => [d.scope, d.completed]));
  const x = (i: number) => 100 * i / Math.max(1, duration);
  const y = (n: number) => 95 - n / peak * 90;
  function path(field: "scope" | "completed") {
    return days.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d[field])}`).join(" ") +
      (field === "scope" && point ? ` H100` : "");
  }
  const large = size === "lg";
  return <section aria-label={label} className={cn(recordFace, "p-5 tabular-nums", large ? "max-w-xl" : "max-w-sm", className)}>
    <header className="flex flex-wrap items-center justify-between gap-2">
      <div><h3 className="text-heading font-medium">{label}</h3>
        <p className="text-xs text-ink-secondary">{dayMonth(start)} – {dayMonth(end)}</p>
      </div>
      <span className={cn("flex items-center gap-1 rounded-full border border-hairline px-2 py-1 text-xs", status === "late" && "text-destructive")}>
        <Clock className="size-3.5" />{badge ?? (status === "left" ? `${t.left}: ${num(left)}` : t[status])}
      </span>
    </header>
    {point ? <>
      <dl className="my-5 grid grid-cols-3 gap-2">
        {[point.scope, point.inProgress, point.completed].map((value, i) =>
          <div key={i}><dt className="text-xs text-ink-secondary">{[t.scope, t.started, t.done][i]}</dt>
            <dd className="flex flex-wrap items-baseline gap-1 text-heading font-medium">{num(value)}
              {i > 0 && point.scope > 0 && <span className="text-xs font-normal text-ink-secondary">{pct(value / point.scope)}</span>}
            </dd>
          </div>)}
      </dl>
      <div role="slider" aria-label={label} aria-valuemin={0} aria-valuemax={index} aria-valuenow={active}
        aria-valuetext={`${dayMonth(date)}, ${t.scope}: ${num(point.scope)}, ${t.started}: ${num(point.inProgress)}, ${t.done}: ${num(point.completed)}`}
        tabIndex={0} className={cn("relative touch-pan-y border-b border-hairline", large ? "h-44" : "h-24")}
        onKeyDown={e => {
          const key = e.key;
          if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "Escape"].includes(key)) return;
          e.preventDefault();
          const step = key === "ArrowLeft" || key === "ArrowDown" ? -1 : 1;
          setCursor(key === "Home" ? 0 : key === "End" || key === "Escape" ? undefined : Math.max(0, Math.min(index, active + step)));
        }} onBlur={() => setCursor(undefined)} onPointerLeave={() => setCursor(undefined)}
        onPointerMove={e => {
          const box = e.currentTarget.getBoundingClientRect();
          setCursor(Math.max(0, Math.round(duration * (e.clientX - box.left) / box.width)));
        }}>
        <motion.svg aria-hidden className="size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none"
          initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }} whileInView={{ clipPath: "inset(0 0% 0 0)" }}
          viewport={{ once: true }} transition={{ duration: reduce ? 0 : 0.24, ease: EASE_SMOOTH_OUT }}>
          <defs><ChartWash id={wash} /></defs>
          {days.length > 1 && <path fill={`url(#${wash})`} d={`${path("completed")} L${x(days.length - 1)},100 L0,100 Z`} />}
          {(["scope", "completed"] as const).map(field => <motion.path key={field}
            className={field === "scope" ? "text-ink-tertiary" : "text-brand"} fill="none" stroke="currentColor"
            strokeWidth={field === "scope" ? 1 : 2} vectorEffect="non-scaling-stroke" strokeLinejoin="round"
            initial={false} animate={{ d: path(field) }} transition={{ duration: reduce ? 0 : 0.24, ease: EASE_SMOOTH_OUT }} />)}
        </motion.svg>
        <span className="absolute inset-y-0 w-px bg-ink-tertiary" style={{ left: `${x(active)}%` }} />
        <span className="absolute size-2 -translate-1/2 rounded-full bg-brand" style={{ left: `${x(active)}%`, top: `${y(point.completed)}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-xs text-ink-secondary">
        <span>{dayMonth(start)}</span><span className="font-medium text-ink">{date === today ? t.today : dayMonth(date)}</span><span>{dayMonth(end)}</span>
      </div>
      {large && <div className="mt-4 flex justify-center gap-4 text-xs">
        <span className="flex items-center gap-2"><span className="h-px w-5 bg-ink-tertiary" />{t.scope}</span>
        <span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-brand" />{t.done}</span>
      </div>}
    </> : <p className="mt-4 text-ink-secondary">{words.controls.empty}</p>}
    {footer && <div className="mt-4 border-t border-hairline pt-3">{footer}</div>}
  </section>;
}
