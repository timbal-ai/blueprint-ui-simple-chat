import { useId, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

import { hasValue, sparkPath, sparkPoints, type TrendValue } from "@/house/figures/trend-math";
import { pct } from "@/house/format";
import { ArrowDownRight, ArrowUpRight } from "@/house/icons";
import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/stacks/ui/tooltip";
import "@/styles/list-figures.css";

export interface ListFigure {
  /** What it counts: "Orders". */
  label: string;
  /** The figure as shown, formatted with `@/house/format`. */
  value: ReactNode;
  /** The dark card's words: how the figure is counted. */
  hint?: string;
  /** The card's first line. Defaults to the label. */
  hintTitle?: string;
  /** Against the period before, as a ratio (0.5 is 50 %). `null` when there is nothing to compare with: a dash. Left out, nothing is drawn. */
  change?: number | null;
  /** Whether more is good. A bad change stays grey: the colour never raises an alarm here. */
  higherIsBetter?: boolean;
  /** The period's points, drawn for their shape alone. */
  spark?: TrendValue[];
  /** The same points one period earlier, dotted behind. */
  before?: TrendValue[];
  /** Where the figure is answered: the whole cell becomes the link. */
  href?: string;
}

const LINE = { width: 76, height: 20 };

/**
 * The figures over a list, in one line: the period they count at the left,
 * then each figure in a column of the same width. More than the sheet holds
 * run on sideways under a fade; they never wrap. The pointer or the keyboard
 * on one quiets the rest and opens what it counts. Only for figures that
 * change what someone does with the list below.
 */
export function ListFigures({ label, figures, lead, className }: {
  /** What the line is, for a screen reader: "Orders today". */
  label: string;
  figures: ListFigure[];
  /** The one control that sets the period of every figure. */
  lead?: ReactNode;
  className?: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  if (!figures.length) return null;
  return (
    <div className={cn("list-figures", className)} data-active={active !== null || undefined} onPointerLeave={() => setActive(null)}>
      {lead ? <div className="list-figures-lead">{lead}</div> : null}
      <SideScroll className="flex-1">
        <dl aria-label={label} className="list-figures-row">
          {figures.map((figure, index) => (
            <Figure key={figure.label} figure={figure} on={active === index} onActive={(on) => setActive(on ? index : null)} />
          ))}
        </dl>
      </SideScroll>
    </div>
  );
}

function Figure({ figure, on, onActive }: { figure: ListFigure; on: boolean; onActive: (on: boolean) => void }) {
  const id = useId();
  const { label, value, hint, hintTitle, change, higherIsBetter, spark, before, href } = figure;
  return (
    <div
      className="list-figure"
      data-on={on || undefined}
      tabIndex={hint && !href ? 0 : undefined}
      aria-describedby={hint ? id : undefined}
      onPointerEnter={() => onActive(true)}
      onFocus={() => onActive(true)}
      onBlur={() => onActive(false)}
    >
      <dt>
        <span className="list-figure-name">{href ? <Link to={href} className="list-figure-link">{label}</Link> : label}</span>
        {hint ? (
          <span aria-hidden className="list-figure-tip">
            <Tooltip open={on} size="md" title={hintTitle ?? label} content={hint} className="size-full">
              <span className="block size-full" />
            </Tooltip>
          </span>
        ) : null}
      </dt>
      <dd>
        <span className="list-figure-value">{value}</span>
        {change === undefined ? null : <Change ratio={change} higherIsBetter={higherIsBetter} />}
        {spark && spark.filter(hasValue).length > 1 ? <Line values={spark} before={before} /> : null}
        {hint ? <span id={id} className="sr-only">{hint}</span> : null}
      </dd>
    </div>
  );
}

function Change({ ratio, higherIsBetter = true }: { ratio: number | null; higherIsBetter?: boolean }) {
  if (ratio === null || !Number.isFinite(ratio) || ratio === 0) return <span aria-hidden className="text-ink-secondary">—</span>;
  const good = ratio > 0 === higherIsBetter;
  const Arrow = ratio > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="list-figure-change" data-good={good || undefined}>
      <span className="sr-only">{ratio > 0 ? words.trend.up : words.trend.down} </span>
      <Arrow aria-hidden />
      {pct(Math.abs(ratio))}
    </span>
  );
}

/** Both periods on one scale, so the dotted line can be compared with the solid one. */
function Line({ values, before = [] }: { values: TrendValue[]; before?: TrendValue[] }) {
  const points = sparkPoints([...values, ...before], LINE.width, LINE.height);
  const step = (index: number, count: number) => 1 + (index / Math.max(1, count - 1)) * (LINE.width - 2);
  const place = (part: typeof points) => sparkPath(part.map((point, index) => (point ? { x: step(index, part.length), y: point.y } : null)));
  return (
    <svg aria-hidden className="list-figure-line" width={LINE.width} height={LINE.height} viewBox={`0 0 ${LINE.width} ${LINE.height}`}>
      {before.length > 1 ? <path data-before d={place(points.slice(values.length))} /> : null}
      <path d={place(points.slice(0, values.length))} />
    </svg>
  );
}
