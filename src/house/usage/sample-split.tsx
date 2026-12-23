import { GlyphButton } from "@/house/controls/glyph-button";
import { Lock, LockOpen } from "@/house/icons";
import { NumberInput } from "@/stacks/ui/number-input";
import { ChartWash } from "@/house/charts/chart-fill";
import { chartColor } from "@/house/charts/chart-math";
import { LOCALE } from "@/house/format";
import { useId, useState } from "react";
import { Slider } from "@/house/controls/slider";
import { num, pct } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import "@/styles/sample-split.css";
import { apportion, distribute } from "./analysis";
import { Figure, SaveChange, type FigureProps } from "./figure";

/** A lock fixes a percentage, not an absolute headcount. */
export function SampleSplit({
  groups,
  initialSize,
  initialShares,
  descriptions,
  value,
  onSave,
  ...props
}: FigureProps & {
  groups: readonly string[];
  initialSize: number;
  initialShares?: readonly number[];
  descriptions?: readonly string[];
  value?: number[];
  onSave?: (shares: number[]) => void | Promise<void>;
}) {
  const { split: say, common } = words.work.usage;
  const wash = useId();
  const t = words.work.usage.reports;
  const [size, setSize] = useState(String(initialSize));
  const [locked, lock] = useState(-1);
  const [draft, set] = useState<number[] | undefined>(() =>
    initialShares
      ? apportion(
          100,
          groups.map((_, i) => initialShares[i] ?? 0),
        )
      : undefined,
  );
  const shares =
    draft?.length === groups.length
      ? draft
      : apportion(
          100,
          groups.map((_, i) => Math.max(0, value?.[i] ?? initialShares?.[i] ?? 1)),
        );
  const counts = apportion(Number(size), shares);
  const fixed = shares[locked] !== undefined;
  return (
    <Figure
      {...props}
      action={
        <Button className="min-h-11" variant="ghost" onClick={() => set(distribute(shares, locked))}>
          {say.reset}
        </Button>
      }
    >
      {!groups.length ? (
        common.none
      ) : (
        <>
          <div className="flex gap-1" aria-hidden>
            {groups.map(
              (name, i) =>
                shares[i] > 0 && (
                  <div key={name} className="min-w-0 text-xs" style={{ width: `${shares[i]}%` }}>
                    <svg className="mb-1 h-6 w-full rounded-md">
                      <defs>
                        <ChartWash across id={`${wash}-${i}`} color={chartColor(i)} from={1} to={0.6} />
                      </defs>
                      <rect width="100%" height="100%" fill={`url(#${wash}-${i})`} />
                    </svg>
                    {shares[i] >= 18 && (
                      <p className="hidden @2xl:block">
                        <span className="block text-figure font-medium">{pct(shares[i] / 100)}</span>
                        <span className="text-ink-secondary">
                          {name} · {num(counts[i])}
                        </span>
                      </p>
                    )}
                  </div>
                ),
            )}
          </div>
          {!onSave && (
            <Input
              label={say.sample}
              inputMode="numeric"
              value={size}
              onValueChange={(value) => {
                if (/^\d{0,12}$/.test(value)) setSize(value);
              }}
            />
          )}
          <ul className="divide-y divide-hairline">
            {groups.map((label, i) => (
              <li key={label} className="grid items-center gap-x-5 gap-y-2 py-3 @lg:grid-cols-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">
                      <i aria-hidden className="mr-2 inline-block size-2 rounded-full" style={{ background: chartColor(i) }} />
                      {label}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {descriptions?.[i] && `${descriptions[i]} · `}
                      {num(counts[i])} {say.people}
                    </p>
                  </div>
                  {groups.length > 2 && (
                    <GlyphButton
                      aria-pressed={i === locked}
                      size="sm"
                      variant="outline"
                      label={`${i === locked ? say.unlock : say.lock} ${label}`}
                      onClick={() => lock(i === locked ? -1 : i)}
                    >
                      {i === locked ? <Lock aria-hidden className="size-4" /> : <LockOpen aria-hidden className="size-4" />}
                    </GlyphButton>
                  )}
                </div>
                {onSave ? (
                  <NumberInput
                    locale={LOCALE}
                    unit="%"
                    aria-label={label}
                    value={shares[i]}
                    min={0}
                    max={i === locked ? 100 : 100 - (shares[locked] ?? 0)}
                    disabled={i === locked || groups.length < 2 || shares[locked] === 100}
                    onValueChange={(n) => set(distribute(shares, locked, i, n))}
                  />
                ) : (
                  <div className="sample-split-track flex min-h-11 items-center pt-8 @lg:pt-0">
                    <Slider
                      aria-label={label}
                      value={[shares[i]]}
                      disabled={groups.length < 2 || i === locked || shares[locked] === 100}
                      max={fixed && locked !== i ? Math.max(1, 100 - shares[locked]) : 100}
                      formatValue={(n) => pct(n / 100)}
                      onValueChange={([next]) => set(distribute(shares, locked, i, next))}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
          {onSave && (
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
              <p aria-live="polite" className="text-xs text-ink-secondary">
                {value?.join() === shares.join() ? t.current : t.draft} ·{" "}
                {groups.map((name, i) => `${name} ${pct(shares[i] / 100)}`).join(" · ")}
              </p>
              <Button
                className="min-h-11"
                variant="ghost"
                onClick={() => {
                  lock(-1);
                  set(
                    apportion(
                      100,
                      groups.map((_, i) => initialShares?.[i] ?? 1),
                    ),
                  );
                }}
              >
                {t.reset}
              </Button>
              <SaveChange
                before={
                  value ??
                  apportion(
                    100,
                    groups.map(() => 1),
                  )
                }
                after={shares}
                onSave={onSave}
                disabled={value?.join() === shares.join()}
                reset={() => set(undefined)}
                label={common.save}
              />
            </footer>
          )}
        </>
      )}
    </Figure>
  );
}
