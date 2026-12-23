import type { ReactNode } from "react";

import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { DatePicker } from "@/house/controls/date-picker";
import { localDay } from "@/house/controls/single-date";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { dateOf } from "@/house/time/period";
import { cn } from "@/lib/utils";
import { Input } from "@/stacks/ui/input";

export interface StockProps { label: string; className?: string }
export type Commit<T> = (data: T) => void | Promise<void>;

export function Sheet({ label, className, detail, children, empty }: StockProps & { detail?: ReactNode; children: ReactNode; empty?: boolean }) {
  return <section aria-label={label} data-stock="" className={cn("@container mx-auto w-full min-w-0 max-w-2xl divide-y divide-hairline rounded-(--r-card) bg-card text-body text-ink tabular-nums shadow-(--shadow-surface) wrap-anywhere max-sm:[&_button]:min-h-11! max-sm:[&_.form-field]:min-h-11! max-sm:[&_.form-field_button]:min-w-11!", className)}>
    <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
      <h3 className="text-heading font-medium">{label}</h3>
      {!empty && detail}
    </header>
    {empty ? <p className="p-4 text-ink-secondary">{words.work.stock.common.empty}</p> : children}
  </section>;
}

export function Line({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-wrap items-center justify-between gap-3 px-4 py-3", className)}>{children}</div>;
}

export function Fact({ name, children, warning }: { name: string; children: ReactNode; warning?: boolean }) {
  return <div className={cn("min-w-0", warning && "text-destructive")}>
    <p className={cn("text-xs", !warning && "text-ink-secondary")}>{name}</p>
    <div className="font-medium">{children}</div>
  </div>;
}

export function Count({ label, value, onChange, invalid, name, wide }: {
  label?: string; name: string; value: number; onChange: (n: number) => void; invalid?: boolean; wide?: boolean;
}) {
  return <div className={cn("max-w-full", wide ? "w-32" : "w-24 max-sm:w-21")}>
    <Input label={label} aria-label={name} inputMode="numeric" autoComplete="off" aria-invalid={invalid}
      value={Number.isNaN(value) ? "" : String(value)} placeholder="0"
      onValueChange={v => { if (/^\d{0,9}$/.test(v)) onChange(v === "" ? NaN : Number(v)); }} />
  </div>;
}

export function DateField({ name, date, onChange, min }: { name: string; date: string; onChange: (next: string) => void; min?: string }) {
  return <DatePicker aria-label={name} value={dateOf(date)} min={min ? dateOf(min) : undefined}
    onValueChange={d => { if (d) onChange(localDay(d)!); }} />;
}

export function Submit({ act, detail, disabled, onConfirm }: { act: string; detail: string; disabled: boolean; onConfirm: () => void | Promise<void> }) {
  return <ConfirmButton act={act} title={act} description={detail} disabled={disabled} onConfirm={async () => {
    try { await onConfirm(); }
    catch (error) { toast.error(words.confirm.failed); throw error; }
  }} />;
}
