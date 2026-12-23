import { num, pct } from "@/house/format";
import { words } from "@/house/locale";
import { RateComparison, type RatePair } from "./rate-comparison";
import type { FigureProps } from "./figure";

export function ProviderHealth({
  requests,
  fallbacks,
  route,
  ...props
}: FigureProps & {
  columns: readonly [string, string];
  rows: readonly RatePair[];
  note: string;
  requests: number;
  fallbacks: number;
  route: { from: string; to: string; count: number };
}) {
  const t = words.work.usage.reports;
  return (
    <RateComparison
      {...props}
      context={
        <div className="space-y-2">
          <p className="text-ink-secondary">
            <span className="text-2xl font-medium text-ink">{num(fallbacks)}</span> {words.work.usage.ai.fallback} /{" "}
            {num(requests)} {t.requests} · {pct(requests ? fallbacks / requests : null)}
          </p>
          <p className="text-xs text-ink-secondary">
            {num(route.count)} {route.from} → {route.to} · {t.routes}: {num(fallbacks - route.count)}
          </p>
        </div>
      }
    />
  );
}
