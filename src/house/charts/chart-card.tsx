import type { ReactNode } from "react";

import { ArrowDownRight, ArrowUpRight } from "@/house/icons";
import { InfoTip } from "@/house/layout/info-tip";
import { cn } from "@/lib/utils";
import "@/styles/charts.css";

export interface ChartChange {
  /** Written with its sign, e.g. "+12.4%". */
  text: string;
  up: boolean;
  /** Whether that is good news (default: a rise is). */
  good?: boolean;
}

export interface ChartCardProps {
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  titleMark?: ReactNode;
  title: string;
  /** How the numbers are computed. Behind the «i». */
  hint?: ReactNode;
  /** The span or the unit, in a few words. */
  note?: ReactNode;
  /** The number the chart is about. It follows the pointer. */
  figure?: ReactNode;
  change?: ChartChange | null;
  /** After the change: what it is measured against, or the date being read. */
  caption?: ReactNode;
  /** One control at the right of the title. */
  actions?: ReactNode;
  /** A metric selector spanning the card, above the number it controls. */
  selector?: ReactNode;
  children: ReactNode;
  /** The key, under the plot. */
  legend?: ReactNode;
  className?: string;
}

/** The face every chart shares: what it is, its number, and then the drawing with room around it. */
export function ChartCard({ page, title, titleMark, hint, note, figure, change, caption, actions, selector, children, legend, className }: ChartCardProps) {
  const Arrow = change?.up ? ArrowUpRight : ArrowDownRight;
  return (
    <section aria-label={title} className={cn(page ? "w-full min-w-0 text-body text-ink" : "chart-card w-full min-w-0 rounded-2xl bg-card px-4 pt-3.25 pb-4 text-body text-ink", className)}>
      {/* A control that leaves the title no room goes under it. */}
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3.5">
        {!page && titleMark}
        <div className={cn("min-w-0", titleMark ? "flex-1" : actions && "flex-1 basis-40")}>
          {page ? null : hint ? (
            <div className="flex min-w-0 items-center gap-1.5">
              <h2 className="truncate text-heading font-semibold">{title}</h2>
              <InfoTip label={title}>{hint}</InfoTip>
            </div>
          ) : (
            <h2 className="truncate text-heading font-semibold">{title}</h2>
          )}
          {note ? <p className="truncate text-ink-secondary">{note}</p> : null}
        </div>
        {/* As tall as the title's line, so a control of any height is level with it. */}
        {actions ? <div className="flex h-5.5 shrink-0 items-center">{actions}</div> : null}
      </div>
      {selector ? <div className="mt-3">{selector}</div> : null}
      {figure !== undefined ? (
        <div className="mt-4">
          <p className="chart-figure truncate font-medium tabular-nums">{figure}</p>
          {change || caption ? (
            <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-ink-secondary">
              {change ? (
                <span className="chart-change flex shrink-0 items-center gap-0.5 font-medium tabular-nums" data-good={change.good ?? change.up}>
                  <Arrow aria-hidden className="size-4" strokeWidth={1.2} />
                  {change.text}
                </span>
              ) : null}
              {caption ? <span className="truncate tabular-nums">{caption}</span> : null}
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="mt-5">{children}</div>
      {legend ? <div className="mt-4">{legend}</div> : null}
    </section>
  );
}

export interface ChartKeyItem {
  label: string;
  color: string;
  value?: string;
  /** A dashed or hollow mark says the same in the plot. */
  mark?: "dot" | "dash" | "ring";
}

/** The key of a chart: a small mark, a word and, where it helps, the value being read. */
export function ChartKey({ items, className }: { items: readonly ChartKeyItem[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1.5 text-ink-secondary", className)}>
      {items.map(({ label, color, value, mark = "dot" }) => (
        <li key={label} className="flex min-w-0 items-center gap-1.5">
          <svg aria-hidden viewBox="0 0 10 10" className="size-2.5 shrink-0">
            {mark === "dash" ? (
              <path d="M0 5H10" stroke={color} strokeWidth={2} strokeDasharray="2.5 1.5" />
            ) : (
              <circle cx={5} cy={5} r={mark === "ring" ? 3.5 : 4} fill={mark === "ring" ? "none" : color} stroke={mark === "ring" ? color : "none"} strokeWidth={1.5} />
            )}
          </svg>
          <span className="truncate">{label}</span>
          {value ? <span className="font-medium text-ink tabular-nums">{value}</span> : null}
        </li>
      ))}
    </ul>
  );
}
