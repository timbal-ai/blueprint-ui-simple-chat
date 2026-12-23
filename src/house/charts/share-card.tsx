import { useState, type ReactNode, type PointerEvent } from "react";
import { lineKey } from "@/house/controls/line-plot";
import { words } from "@/house/locale";
import { ChartCard, type ChartCardProps } from "./chart-card";

interface Reading {
  label: string;
  amount: string;
  percent: string;
  color: string;
}

interface Props extends Pick<ChartCardProps, "title" | "note" | "actions" | "className"> {
  rows: readonly Reading[];
  total: string;
  summaryLabel?: string;
  /** A circle carries its own headline; a map carries its own labels. */
  layout: "circle" | "grid" | "map";
  children: (active: number | null) => ReactNode;
}

/** Marks and their key share a single keyboard stop, including items too small to draw. */
export function ShareCard({ rows, total, children, layout, summaryLabel, ...card }: Props) {
  const [at, setAt] = useState<number | null>(null);
  const active = at !== null && rows[at] ? at : null;
  const row = active === null ? null : rows[active]!;
  const text = words.work.charts;
  const point = (event: PointerEvent<HTMLDivElement>) => {
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-share]");
    setAt(target && event.currentTarget.contains(target) ? Number(target.getAttribute("data-share")) : null);
  };
  const map = layout === "map";
  const headline = layout !== "circle" || !rows.length;
  return (
    <ChartCard {...card}
      figure={headline ? rows.length ? row?.amount ?? total : text.missing : undefined}
      caption={headline && rows.length ? row ? `${row.percent} · ${row.label}` : text.shareTotal : null}
    >
      {rows.length > 0 && (
        <div role="slider" tabIndex={0} aria-label={card.title} aria-valuemin={0} aria-valuemax={rows.length}
          aria-valuenow={active === null ? 0 : active + 1}
          aria-valuetext={row ? `${row.label}: ${row.amount}, ${row.percent}` : `${summaryLabel ?? text.shareTotal}: ${total}`}
          className="chart-reader rounded-lg touch-pan-y"
          onPointerMove={point} onPointerDown={point}
          onPointerLeave={event => event.pointerType !== "touch" && setAt(null)}
          onBlur={() => setAt(null)}
          onKeyDown={event => {
            const key = event.key === "ArrowDown" ? "ArrowRight" : event.key === "ArrowUp" ? "ArrowLeft" : event.key;
            const next = lineKey(key, active ?? (key === "ArrowRight" ? -1 : rows.length), rows.length - 1);
            if (next === undefined || (next === null && active === null)) return;
            event.preventDefault();
            event.stopPropagation();
            setAt(next);
          }}
        >
          <div aria-hidden className={map ? undefined : "flex flex-wrap items-center justify-evenly gap-x-10 gap-y-5"}>
            {map ? children(active) : (
              <>
                <div className="relative aspect-square w-full max-w-52">{children(active)}</div>
                <ul className="min-w-0 max-w-sm grow basis-64 tabular-nums">
                  {rows.map(({ label, color, amount, percent }, index) => (
                    <li key={index} data-share={index} className="flex items-center gap-2 py-2.5 wrap-anywhere"
                      style={{ opacity: active === null || active === index ? 1 : 0.45 }}>
                      <i className="size-2 shrink-0 rounded-full" style={{ background: color }} />
                      <span className="flex-1 text-ink-secondary">{label}</span>
                      <span className="max-w-1/2 text-right font-medium">{amount}</span>
                      <span className="w-12 text-right text-ink-secondary">{percent}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      )}
    </ChartCard>
  );
}

export function RingFigure({ figure, caption }: { figure: string; caption: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
      <svg viewBox="0 0 112 36" className="w-1/2 fill-current">
        <text x={56} y={27} textAnchor="middle" className="chart-figure font-medium tabular-nums"
          textLength={figure.length > 6 ? 106 : undefined} lengthAdjust="spacingAndGlyphs">{figure}</text>
      </svg>
      <span className="text-xs text-ink-secondary">{caption}</span>
    </div>
  );
}
