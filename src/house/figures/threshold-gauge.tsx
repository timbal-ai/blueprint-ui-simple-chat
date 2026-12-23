import { LimitAlert, ProgressNone, Tick, TriangleAlert } from "@/house/icons";
import { thresholdScale, type ThresholdScale } from "./threshold-scale";
import "@/styles/threshold-gauge.css";

export interface ThresholdGaugeProps extends ThresholdScale {
  label: string;
  caption: string;
  format: (value: number) => string;
  warningLabel: string;
  limitLabel: string;
  statusLabels: readonly [string, string, string];
}

function ThresholdMark({ status }: { status: 0 | 1 | 2 }) {
  if (status === 2) return <LimitAlert aria-hidden className="size-4" />;
  if (status === 1) return <TriangleAlert aria-hidden className="size-4" />;
  return (
    <span aria-hidden className="relative grid size-4 place-items-center">
      <ProgressNone className="absolute size-8" />
      <Tick className="size-2.5" />
    </span>
  );
}

/** A single reading with two inclusive cut-offs. The two strokes across the
 * track and the labelled status distinguish the zones without using hue. */
export function ThresholdGauge(props: ThresholdGaugeProps) {
  const dial = thresholdScale(props);
  const { value, min = 0, max, format, label, caption, statusLabels } = props;
  const amount = format(value);
  const state = statusLabels[dial.status];
  return (
    <div className="threshold-gauge flex w-full min-w-0 flex-col items-center gap-3" data-level={dial.status}>
      <div className="relative max-w-full" style={{ width: dial.diameter }} role="meter" aria-label={label}
        aria-valuenow={Math.max(min, Math.min(max, value))} aria-valuemin={min} aria-valuemax={Math.max(min, max)}
        aria-valuetext={`${amount}, ${state}`}>
        <svg aria-hidden className="block w-full overflow-visible" viewBox={`0 0 ${dial.width} ${dial.height}`}>
          <g fill="none" strokeWidth={17}>
            <path d={dial.track} stroke="var(--track)" />
            <path d={dial.caution} stroke="var(--warning-soft)" />
            <path d={dial.excess} stroke="var(--danger-soft)" />
            <path className="threshold-level" d={dial.track} stroke="var(--threshold-level)" pathLength={1} strokeDasharray={`${dial.ratio} 1`} />
          </g>
          {dial.marks.map(({ gap, tick, labelAt, alignment, above }, i) => (
            <g key={i}>
              <line {...gap} stroke="var(--card)" strokeWidth={5} />
              <line {...tick} stroke={i ? "var(--tone-danger-fg)" : "var(--tone-warning-fg)"} strokeWidth={2} />
              <text {...labelAt} textAnchor={alignment} dy={above ? "-0.1em" : "0.35em"}
                fill="var(--ink-secondary)" fontSize={dial.labelSize}>
                {i ? props.limitLabel : props.warningLabel}
              </text>
            </g>
          ))}
          <g className="threshold-tick" style={{ transform: `translate(${dial.point.x}px, ${dial.point.y}px)` }}>
            <circle className="threshold-cap" r={11.5} fill="var(--card)" />
            <circle r={5.5} fill="var(--threshold-level)" />
          </g>
        </svg>
        <div className="absolute inset-x-0 bottom-0 text-center">
          <p className="text-body text-ink-secondary">{caption}</p>
          <p className="threshold-value font-medium text-ink tabular-nums">{amount}</p>
        </div>
      </div>
      <span className="threshold-status inline-flex h-6 items-center gap-1 rounded-full pr-2.5 pl-1.5 text-xs font-medium">
        <ThresholdMark status={dial.status} />
        {state}
      </span>
    </div>
  );
}
