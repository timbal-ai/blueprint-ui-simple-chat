import { GlyphButton } from "@/house/controls/glyph-button";
import { Refresh } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { Layers } from "@/house/icons";
import { useState } from "react";
import { num } from "@/house/format";
import { words } from "@/house/locale";

import { NumberInput } from "@/stacks/ui/number-input";
import { StockMeter, Fact, Line, Sheet, type StockProps } from "./fields";
import { assemble, type Part } from "./units";

export interface BundleAvailabilityProps extends StockProps {
  parts: readonly Part[];
}

/** A local what-if: changes do not adjust actual inventory. */
export function BundleAvailability({ parts, ...props }: BundleAvailabilityProps) {
  const { bundle: t, common: c } = words.work.stock;
  const [draft, setDraft] = useState<Record<string, Partial<Part>>>({});
  const { count, lines, valid } = assemble(parts.map((p) => ({ ...p, ...draft[p.id] })));
  return (
    <Sheet
      block
      mark={<Layers aria-hidden />}
      {...props}
      empty={!parts.length}
      state={<StatusBadge>{!valid ? c.invalid : count ? words.work.stock.tools.available : c.sold}</StatusBadge>}
    >
      <Line className="m-4 rounded-xl bg-surface-sunken">
        <span aria-live="polite">
          <strong className="mr-2 text-display font-medium">{valid ? num(count) : "—"}</strong>
          <span className="text-body text-ink-secondary">{t.kits}</span>
        </span>
        <span>
          {valid && <>{words.work.stock.tools.limited}: </>}
          {valid &&
            lines
              .filter((l) => l.need)
              .map((l) => `${l.label} · ${c.left}: ${num(l.left)}`)
              .join(" / ")}
        </span>
      </Line>
      {lines.map((p) => (
        <Line key={p.id} className={valid && p.need > 0 ? "m-4 rounded-xl bg-surface-sunken py-4" : "m-4 rounded-xl py-4"}>
          <div className="min-w-28 flex-1 max-sm:basis-full">
            <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
              {p.label}
              {valid && p.need > 0 && <StatusBadge tone="warning">{t.limit}</StatusBadge>}
            </p>
            {valid && (
              <>
                <p className="mt-1 text-xs text-ink-secondary">
                  {p.id} · {num(p.stock)} ÷ {num(p.each)} = {num(Math.floor(p.stock / p.each))}
                </p>
                <p className="mt-3 text-xs">
                  {words.work.stock.tools.used}: {num(p.each * count)} / {num(p.stock)}
                </p>
                <StockMeter used={p.each * count} total={p.stock} />
              </>
            )}
            {valid && p.need > 0 && (
              <p className="mt-2 text-xs font-medium">
                {t.need}: {num(p.need)}
              </p>
            )}
          </div>
          {(["each", "stock"] as const).map((key) => {
            const label = key === "each" ? t.each : c.stock;
            return (
              <div key={key} className="w-36">
                <NumberInput
                  label={label}
                  aria-label={`${p.label} · ${label}`}
                  value={p[key]}
                  min={key === "each" ? 1 : 0}
                  onValueChange={(value) => setDraft({ ...draft, [p.id]: { ...draft[p.id], [key]: value } })}
                />
              </div>
            );
          })}
          <div className="w-16">
            <Fact name={c.left}>{valid ? num(p.left) : "—"}</Fact>
          </div>
        </Line>
      ))}
      <Line>
        <span role="status" className="text-destructive">
          {!valid && c.invalid}
        </span>
        <GlyphButton
          label={c.reset}
          variant="outline"
          size="sm"
          disabled={!Object.keys(draft).length}
          onClick={() => setDraft({})}
        >
          <Refresh />
        </GlyphButton>
      </Line>
    </Sheet>
  );
}
