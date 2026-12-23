import { useState } from "react";
import { Slider } from "@/house/controls/slider";
import { num, pct } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import "@/styles/sample-split.css";
import { apportion, distribute } from "./analysis";
import { Figure, type FigureProps } from "./figure";

/** Preview only. A lock fixes a percentage, not an absolute headcount. */
export function SampleSplit({
  groups,
  initialSize,
  ...props
}: FigureProps & {
  groups: readonly string[];
  initialSize: number;
}) {
  const { split: say, common } = words.work.usage;
  const [size, setSize] = useState(String(initialSize));
  const [locked, lock] = useState(-1);
  const [draft, set] = useState<number[]>();
  const shares =
    draft?.length === groups.length
      ? draft
      : apportion(
          100,
          groups.map(() => 1),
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
          <Input
            label={say.sample}
            inputMode="numeric"
            value={size}
            onValueChange={(value) => {
              if (/^\d{0,12}$/.test(value)) setSize(value);
            }}
          />
          <ul className="divide-y divide-hairline">
            {groups.map((label, i) => (
              <li key={label} className="grid items-center gap-x-5 py-2 @lg:grid-cols-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">
                      {label} · {pct(shares[i] / 100)}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {num(counts[i])} {say.people}
                    </p>
                  </div>
                  {groups.length > 2 && (
                    <Button
                      className="min-h-11"
                      size="sm"
                      variant="outline"
                      aria-label={`${i === locked ? say.unlock : say.lock} ${label}`}
                      onClick={() => lock(i === locked ? -1 : i)}
                    >
                      {i === locked ? say.unlock : say.lock}
                    </Button>
                  )}
                </div>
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
              </li>
            ))}
          </ul>
        </>
      )}
    </Figure>
  );
}
