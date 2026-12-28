import { useId, useMemo, useState } from "react";

import { usePlotWidth } from "@/house/controls/line-plot";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { plotHeight, waterfallKey, waterfallLayout, waterfallTip, type WaterfallLayout, type WaterfallStep } from "./waterfall-model";
import "@/styles/waterfall-chart.css";

export type { WaterfallStep };

export interface WaterfallChartProps {
  title: string;
  steps: readonly WaterfallStep[];
  format: (value: number) => string;
}

function WaterfallPlot({ layout, title, active }: { layout: WaterfallLayout; title: string; active: number | null }) {
  const wash = useId();
  const { bars, barWidth, width, guides, zero } = layout;
  const selected = active === null ? undefined : bars[active];
  return (
    <svg role="img" aria-label={`${title}: ${bars.map((bar) => bar.text).join("; ")}.`} width="100%" height={plotHeight}>
      <defs>
        <linearGradient id={wash} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="var(--chart-1)" stopOpacity={0.16} />
          <stop offset="1" stopColor="var(--chart-1)" stopOpacity={0} />
        </linearGradient>
      </defs>
      {guides.map((y, i) => <line key={i} y1={y} y2={y} x2={width} stroke="var(--waterfall-grid)" />)}
      {selected && (
        <rect x={selected.left - 6} width={barWidth + 12} y={selected.upper - 6}
          height={plotHeight - selected.upper + 2} rx={6} fill={`url(#${wash})`} />
      )}
      {bars.slice(1).map((bar, i) => (
        <line key={i} x1={bars[i].right} x2={bar.left} y1={bars[i].join} y2={bars[i].join} stroke="var(--waterfall-join)" />
      ))}
      {bars.map((bar, i) => (
        <g key={i}>
          <rect x={bar.left} width={barWidth} y={bar.upper} height={Math.max(1.5, bar.lower - bar.upper)} rx={4}
            fill={!bar.change ? "var(--ink)" : bar.loss ? "var(--waterfall-loss)" : "var(--chart-1)"} />
          {bar.showValue && (
            <text x={bar.x} y={bar.captionBelow ? bar.lower + 15 : bar.upper - 7} textAnchor="middle"
              opacity={selected && bar !== selected ? 0.7 : 1} fill={bar === selected ? "var(--ink)" : "var(--ink-secondary)"}
              className="text-xs font-medium tabular-nums">{bar.displayed}</text>
          )}
        </g>
      ))}
      <line y1={Math.round(zero) - 0.5} y2={Math.round(zero) - 0.5} x2={width} stroke="var(--border)" />
    </svg>
  );
}

function WaterfallReading({ layout, index }: { layout: WaterfallLayout; index: number }) {
  const bar = layout.bars[index];
  const tip = waterfallTip(layout, index);
  return (
    <div aria-hidden className="waterfall-tip pointer-events-none absolute rounded-xl px-3 py-2 text-xs text-ink-secondary" style={tip.style}>
      <p className="flex items-center gap-1.5">
        <span className={cn("size-2 shrink-0 rounded-full", !bar.change ? "bg-ink" : bar.loss ? "bg-(--waterfall-loss)" : "bg-(--chart-1)")} />
        <span className="truncate">{bar.label}</span>
      </p>
      <p className="mt-1 truncate text-heading font-medium text-ink tabular-nums">{bar.figure}</p>
      {!tip.small && <p className="truncate tabular-nums">{bar.detail}</p>}
    </div>
  );
}

/** The SVG conveys the whole bridge; one keyboard stop lets a reader explore
 * its movements individually without tabbing through every column. */
export function WaterfallChart({ title, steps, format }: WaterfallChartProps) {
  const { frame, width } = usePlotWidth();
  const [cursor, setCursor] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const layout = useMemo(() => waterfallLayout(steps, width, format), [steps, width, format]);
  const { bars, sparse, barWidth } = layout;
  const stop = Math.min(cursor, bars.length - 1);
  return (
    <section className="waterfall-chart w-full min-w-0 rounded-2xl bg-card px-4 pt-3 pb-4 text-ink">
      <div className="flex items-start justify-between gap-4">
        <h2 className="waterfall-title min-w-0 text-heading font-semibold wrap-anywhere">{title}</h2>
        <div className="min-w-0 text-right tabular-nums">
          <p className="waterfall-total truncate font-medium">{layout.closing}</p>
          <p className="truncate text-xs text-ink-secondary">
            <span className={layout.gain ? "text-(--tone-success-fg)" : "text-(--tone-danger-fg)"}>{layout.net}</span>{" "}{words.indicators.net}
          </p>
        </div>
      </div>
      <div ref={frame} className="relative mt-5" style={{ height: plotHeight }}>
        <WaterfallPlot title={title} layout={layout} active={active} />
        <div role="list" aria-label={title} className="absolute inset-0 flex"
          onPointerLeave={() => setActive(null)} onBlur={() => setActive(null)}>
          {bars.map((bar, i) => (
            <div key={i} role="listitem" aria-label={bar.text} tabIndex={i === stop ? 0 : -1}
              className="waterfall-hit min-w-0 flex-1 rounded-xl outline-none"
              onPointerEnter={() => setActive(i)}
              onPointerDown={() => setActive(i)}
              onFocus={() => { setActive(i); setCursor(i); }}
              onKeyDown={(event) => {
                if (event.key === "Escape" && active !== null) {
                  event.preventDefault();
                  event.stopPropagation();
                  setActive(null);
                  return;
                }
                const next = waterfallKey(event.key, i, bars.length);
                if (next === undefined) return;
                event.preventDefault();
                setActive(next);
                (event.currentTarget.parentElement?.children[next] as HTMLElement)?.focus({ preventScroll: true });
              }} />
          ))}
        </div>
        {active !== null && bars[active] && <WaterfallReading layout={layout} index={active} />}
        <span className="sr-only" role="status">{active !== null ? bars[active]?.text : ""}</span>
      </div>
      <div aria-hidden className="relative mt-2 h-5">
        {bars.map((bar, i) => {
          const edge = sparse && (i === 0 || i === bars.length - 1);
          const hidden = sparse && !edge && i !== active;
          return (
            <span key={i} className={cn("absolute truncate text-ink-secondary", sparse ? "text-xs leading-5" : "text-body", i === active && "text-ink", hidden && "invisible")}
              ref={sparse && !edge && i === active ? (node) => {
                // Keep both end dates legible, even when translated names are long.
                const row = node?.parentElement;
                if (!node || !row) return;
                const first = row.firstElementChild!.getBoundingClientRect();
                const last = row.lastElementChild!.getBoundingClientRect();
                const current = node.getBoundingClientRect();
                if (current.left < first.right + 8 || current.right > last.left - 8) {
                  node.style.visibility = "hidden";
                  return () => { node.style.removeProperty("visibility"); };
                }
              } : undefined}
              style={edge
                ? { [i === 0 ? "left" : "right"]: barWidth / 3, maxWidth: width / 2 - barWidth / 3 }
                : { left: bar.x, transform: "translateX(-50%)", maxWidth: sparse ? width / 2 : layout.column - 4 }}>
              {bar.label}
            </span>
          );
        })}
      </div>
    </section>
  );
}
