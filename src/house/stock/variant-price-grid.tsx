import { StatusBadge } from "@/house/state/status-badge";
import { Tag } from "@/house/icons";
import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { config } from "@/app/config";
import { LOCALE, minorCurrency, num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { NumberInput } from "@/stacks/ui/number-input";
import { adjustPrices, matrix, reprice, type Variant } from "./commerce";
import { Line, Sheet, Submit, type Commit, type StockProps } from "./fields";

export interface VariantPriceGridProps extends StockProps {
  variants: readonly Variant[];
  currency?: string;
  adjustment?: number;
  onApply: Commit<Record<string, number>>;
}

export function VariantPriceGrid({ variants, currency, adjustment, onApply, ...props }: VariantPriceGridProps) {
  const { grid: t } = words.work.stock;
  const { format, unit } = minorCurrency(currency);
  const [selected, setSelected] = useState<string[]>([]);
  const [mode, setMode] = useState(adjustment === undefined ? "equal" : "adjust");
  const [draft, setDraft] = useState((adjustment ?? 0) / unit);
  const price = Math.round(draft * unit);
  const changes: Record<string, number> =
    mode === "equal" ? reprice(variants, selected, price) : adjustPrices(variants, selected, price);
  const count = Object.keys(changes).length;
  const { colors, sizes } = matrix(variants);
  const { tools, common } = words.work.stock;
  function toggle(ids: string[], on: boolean) {
    setSelected(on ? [...new Set([...selected, ...ids])] : selected.filter((id) => !ids.includes(id)));
  }
  return (
    <Sheet
      block
      mark={<Tag aria-hidden />}
      {...props}
      empty={!variants.length}
      state={
        <StatusBadge>
          {t.selected}: {num(selected.length)}
        </StatusBadge>
      }
    >
      <div className="grid items-start gap-4 p-4 @3xl:grid-cols-3">
        <div className="grid min-w-0 gap-2 rounded-xl bg-surface-sunken p-3 @md:grid-cols-2 @3xl:col-span-2 @3xl:grid-cols-3">
          {colors.map((color) => {
            const row = variants.filter((v) => v.color === color);
            const ids = row.map((v) => v.id);
            return (
              <div className="grid min-w-0 gap-2 [&>label]:w-full!" key={color}>
                <Checkbox
                  label={<span className="text-sm font-medium">{color}</span>}
                  className="w-full! min-h-11 items-center! rounded-lg bg-card px-3"
                  checked={
                    ids.every((id) => selected.includes(id))
                      ? true
                      : ids.some((id) => selected.includes(id))
                        ? "mixed"
                        : false
                  }
                  onCheckedChange={(on) => toggle(ids, on)}
                />
                {sizes.map((size) => {
                  const v = row.find((r) => r.size === size);
                  if (!v)
                    return (
                      <div key={size} className="min-h-24">
                        {size} · —
                      </div>
                    );
                  return (
                    <Checkbox
                      key={size}
                      checked={selected.includes(v.id)}
                      onCheckedChange={(on) => toggle([v.id], on)}
                      className="w-full! min-h-24 items-center! rounded-xl bg-card p-3 hover:bg-fill-hover has-checked:inset-ring has-checked:inset-ring-brand"
                      label={
                        <span className="block text-sm font-medium text-ink">
                          <span className="block text-xs font-normal text-ink-secondary">
                            {v.id} · {v.size}
                          </span>
                          {changes[v.id] ? (
                            <>
                              <span className="font-medium text-brand">{format(changes[v.id])}</span>{" "}
                              <s className="text-xs">{format(v.price)}</s>
                            </>
                          ) : (
                            format(v.price)
                          )}
                          <span className="block text-xs font-normal text-ink-secondary">
                            {v.locked ? t.locked : v.stock !== undefined ? `${common.stock} · ${num(v.stock)}` : v.color}
                          </span>
                        </span>
                      }
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
        <div className="min-w-0 space-y-4 rounded-xl bg-surface-sunken p-4">
          <SegmentedControl
            aria-label={t.change}
            layout="stretch"
            value={mode}
            onValueChange={(v) => {
              setMode(v);
              setDraft(v === "equal" ? 0 : (adjustment ?? 0) / unit);
            }}
            options={[
              { value: "adjust", label: tools.adjust },
              { value: "equal", label: tools.equal },
            ]}
          />
          <NumberInput
            label={mode === "equal" ? tools.equal : tools.adjust}
            value={draft}
            min={mode === "equal" ? 0 : -1000000}
            step={1 / unit}
            locale={LOCALE}
            formatOptions={{
              style: "currency",
              currency: currency ?? config.currency,
              minimumFractionDigits: Math.log10(unit),
            }}
            onValueChange={setDraft}
          />
          {mode === "adjust" && <p className="text-xs text-ink-secondary">{tools.adjustHint}</p>}
          {variants
            .filter((v) => v.locked && selected.includes(v.id))
            .map((v) => (
              <p key={v.id} className="text-xs">
                {v.id} · {v.contract ?? t.locked} · {format(v.price)}
              </p>
            ))}
          <Button variant="outline" disabled={!selected.length} onClick={() => setSelected([])}>
            {t.clear}
          </Button>
        </div>
      </div>
      <Line>
        <span aria-live="polite">
          {selected.length ? `${t.change} · ${num(count)} / ${num(selected.length)}` : tools.choose}
        </span>
        <Submit
          act={t.apply}
          disabled={!count}
          detail={Object.entries(changes)
            .map(([id, n]) => `${id} · ${format(n)}`)
            .join(" / ")}
          onConfirm={async () => {
            await onApply(changes);
            setSelected([]);
          }}
        />
      </Line>
    </Sheet>
  );
}
