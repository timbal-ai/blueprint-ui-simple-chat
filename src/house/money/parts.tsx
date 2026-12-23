import { BlockHeader } from "@/house/layout/block-header";
import { useState, type ReactNode } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { save } from "@/house/confirm/save";
import { toast } from "@/house/controls/toast";
import { Meter, Sparkline } from "@/house/figures/marks";
import { dayMonth, minorCurrency } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { type Account, type Write, parseUnits } from "./ledger";

export function Sheet({ label, className, header, children }: Account & { header?: ReactNode; children: ReactNode }) {
  return (
    <section
      aria-label={label}
      className={cn(
        "@container min-w-0 rounded-(--r-card) bg-card p-5 text-body text-ink shadow-(--shadow-surface) wrap-anywhere tabular-nums space-y-5",
        "max-sm:[&_footer_button]:min-h-11! max-sm:[&_.choice-segments]:h-12!",
        className,
      )}
    >
      {header ?? <BlockHeader title={label}/>}
      {children}
    </section>
  );
}
export function Group({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div className="border-t border-hairline pt-3">
      {label && <h3 className="mb-1 text-xs font-medium text-ink-secondary">{label}</h3>}
      {children}
    </div>
  );
}
export function Row({
  label,
  detail,
  children,
  large = false,
  alert = false,
}: {
  label: ReactNode;
  detail?: ReactNode;
  children: ReactNode;
  large?: boolean;
  alert?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-1.5">
      <div className="min-w-0 text-ink-secondary">
        {label}
        {detail && <div className="text-xs">{detail}</div>}
      </div>
      <div className={cn("min-w-0", large && "text-2xl font-medium", alert && "text-destructive")}>{children}</div>
    </div>
  );
}
export function Gauge({ label, value, max, children }: { label: string; value: number; max: number; children: ReactNode }) {
  return (
    <div className="pb-2">
      <Row label={label} alert={value > max}>
        {children}
      </Row>
      <Meter className="w-full" value={max ? value / max : value ? 1 : 0} />
    </div>
  );
}
export function Field({
  label,
  raw,
  set,
  digits = 0,
  error,
  disabled,
}: {
  label: string;
  raw: string;
  set: (value: string) => void;
  digits?: number;
  error?: string;
  disabled?: boolean;
}) {
  const common = words.work.money.common;
  return (
    <Input
      autoComplete="off"
      label={label}
      inputMode={digits ? "decimal" : "numeric"}
      value={raw}
      onValueChange={set}
      disabled={disabled}
      error={raw && parseUnits(raw, digits) === null ? (digits ? common.invalid : common.whole) : error}
    />
  );
}
export function Commit({ act, context, disabled, run }: { act: string; context: string; disabled?: boolean; run: Write }) {
  return (
    <footer className="flex justify-end border-t border-hairline pt-3">
      <ConfirmButton
        key={JSON.stringify([act, context])}
        act={act}
        title={act}
        description={context}
        disabled={disabled}
        onConfirm={async () => {
          try {
            await run();
          } catch (error) {
            toast.error(words.confirm.failed);
            throw error;
          }
        }}
      />
    </footer>
  );
}
export function Change({ label, run, undo, disabled, primary }: { label: string; run: Write; undo?: Write; disabled?: boolean; primary?: boolean }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      size="sm"
      variant={primary ? "primary" : "secondary"}
      disabled={disabled}
      loading={busy}
      onClick={async () => {
        setBusy(true);
        try {
          if (undo) await save({ send: async () => run(), undo: async () => undo(), done: words.work.money.common.saved });
          else await run();
        } catch {
          toast.error(words.confirm.failed);
        } finally {
          setBusy(false);
        }
      }}
    >
      {label}
    </Button>
  );
}
export type Point = { date: string; amount: number };
export function History({ points, currency }: { points: readonly Point[]; currency?: string }) {
  const { format } = minorCurrency(currency);
  if (!points.length) return null;
  const first = points[0],
    last = points[points.length - 1];
  return (
    <div>
      {points.length > 1 && <Sparkline values={points.map((p) => p.amount - first.amount)} tone="brand" height={68} />}
      <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-ink-secondary">
        <span>
          {dayMonth(first.date)} · {format(first.amount)}
        </span>
        {points.length > 1 && (
          <span>
            {dayMonth(last.date)} · {format(last.amount)}
          </span>
        )}
      </div>
    </div>
  );
}
