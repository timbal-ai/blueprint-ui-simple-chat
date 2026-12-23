import { useId, type ReactNode } from "react";
import { ChartWash } from "@/house/charts/chart-fill";
import { BlockHeader, type BlockHeaderProps } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";
import { ChevronDown, ChevronUp } from "@/house/icons";
import { cn } from "@/lib/utils";

export function Frame({
  className,
  children,
  bodyClassName,
  ...header
}: BlockHeaderProps & { children: ReactNode; bodyClassName?: string }) {
  return (
    <section
      className={cn(
        "@container min-w-0 rounded-(--r-card) bg-card p-4 text-body text-ink wrap-anywhere tabular-nums shadow-(--shadow-surface) sm:p-5 max-sm:[&_button:not([role=switch])]:min-h-11!",
        header.page && "rounded-none bg-transparent p-0 shadow-none sm:p-0",
        className,
      )}
    >
      <BlockHeader {...header} className="mb-5" />
      <div className={cn("flex min-w-0 flex-col", bodyClassName)}>{children}</div>
    </section>
  );
}

export function ExpandRows({ expanded, label, toggle }: { expanded: boolean; label: string; toggle: () => void }) {
  const Icon = expanded ? ChevronUp : ChevronDown;
  return (
    <GlyphButton className="max-sm:size-11!" label={label} aria-expanded={expanded} onClick={toggle}>
      <Icon className="size-4" />
    </GlyphButton>
  );
}

export function Columns({
  values,
  count = values.length,
  marker,
  at,
}: {
  count?: number;
  values: readonly number[];
  marker?: number;
  at?: number | null;
}) {
  const id = useId();
  const max = Math.max(1, ...values);
  if (!values.length) return null;
  return (
    <svg aria-hidden className="chart-wipe h-7 w-full" viewBox={`0 0 ${count * 10} 28`} preserveAspectRatio="none">
      <defs>
        <ChartWash id={id} from={1} to={0.34} />
      </defs>
      {values.map((value, i) => {
        const height = Math.max(1, (value * 25) / max);
        return (
          <rect
            key={i}
            x={i * 10 + 1}
            y={28 - height}
            width="8"
            height={height}
            rx="1"
            fill={`url(#${id})`}
            opacity={at == null || at === i ? 1 : 0.4}
          />
        );
      })}
      {marker !== undefined && marker >= 0 && marker < count && (
        <path d={`M${marker * 10} 0v28`} stroke="currentColor" vectorEffect="non-scaling-stroke" />
      )}
    </svg>
  );
}

export function Bullet({
  value,
  marker,
  markerLabel,
  forecast,
  late,
}: {
  value: number;
  marker?: number;
  markerLabel?: ReactNode;
  forecast?: number;
  late?: boolean;
}) {
  const id = useId();
  return (
    <>
      {markerLabel && marker !== undefined && (
        <div className="mt-2 flex text-xs text-ink-secondary">
          <span
            className="relative max-w-full text-center"
            style={{ left: `${marker * 100}%`, transform: `translateX(-${marker * 100}%)` }}
          >
            {markerLabel}
          </span>
        </div>
      )}
      <div aria-hidden className="relative my-2 h-2 rounded-full bg-fill">
        <svg className="chart-widen h-full w-full rounded-full">
          <defs>
            <ChartWash id={id} across from={1} to={0.54} color={late ? "var(--tone-warning-fg)" : undefined} />
          </defs>
          {forecast !== undefined && <rect height="100%" fill="currentColor" opacity={0.28} width={`${100 * forecast}%`} />}
          <rect width={`${100 * value}%`} height="100%" fill={`url(#${id})`} />
        </svg>
        {marker !== undefined && (
          <span
            className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-ink"
            style={{ left: `${100 * marker}%` }}
          />
        )}
      </div>
    </>
  );
}
