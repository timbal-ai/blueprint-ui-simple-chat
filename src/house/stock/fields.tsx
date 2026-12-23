import { BlockHeader } from "@/house/layout/block-header";
import type { ReactNode } from "react";

import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { DatePicker } from "@/house/controls/date-picker";
import { localDay } from "@/house/controls/single-date";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { dateOf } from "@/house/time/period";
import { cn } from "@/lib/utils";
import { Input } from "@/stacks/ui/input";

export interface StockProps {
  label: string;
  className?: string;
  subtitle?: string;
  mark?: ReactNode;
}
export type Commit<T> = (data: T) => void | Promise<void>;

export function Sheet({
  label,
  subtitle,
  mark,
  className,
  detail,
  block = false,
  state,
  children,
  empty,
}: StockProps & { detail?: ReactNode; block?: boolean; state?: ReactNode; children: ReactNode; empty?: boolean }) {
  return (
    <section
      aria-label={label}
      data-stock=""
      className={cn(
        "@container mx-auto w-full min-w-0 max-w-2xl divide-y divide-hairline rounded-(--r-card) bg-card text-body text-ink tabular-nums shadow-(--shadow-surface) wrap-anywhere",
        className,
      )}
    >
      {block ? (
        <BlockHeader
          className="items-center px-4 py-5"
          mark={mark}
          title={label}
          line={subtitle}
          state={!empty && state}
          aside={!empty && detail}
        />
      ) : (
        <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          {mark && <span className="grid size-10 place-items-center rounded-xl bg-surface-sunken">{mark}</span>}
          <div className="min-w-32 flex-1">
            <h3 className="text-heading font-medium">{label}</h3>
            {subtitle && <p className="mt-1 text-xs text-ink-secondary">{subtitle}</p>}
          </div>
          {!empty && detail}
        </header>
      )}
      {empty ? <p className="p-4 text-ink-secondary">{words.work.stock.common.empty}</p> : children}
    </section>
  );
}

export function StockMeter({ used, total }: { used: number; total: number }) {
  const n = Number.isFinite(total) && total > 0 ? Math.min(total, 10) : 1;
  const ratio = Number.isFinite(used) && total > 0 ? Math.max(0, used / total) : 0;
  return (
    <div aria-hidden className="mt-2 flex h-1.5 w-full gap-1">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="flex-1 overflow-hidden rounded-full bg-fill">
          <div
            className="h-full bg-ink motion-safe:transition-[width]"
            style={{ width: `${Math.max(0, Math.min(1, ratio * n - i)) * 100}%` }}
          />
        </div>
      ))}
    </div>
  );
}

export function Line({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-wrap items-center justify-between gap-3 px-4 py-3", className)}>{children}</div>;
}

export function Fact({ name, children, warning }: { name: string; children: ReactNode; warning?: boolean }) {
  return (
    <div className={cn("min-w-0", warning && "text-destructive")}>
      <p className={cn("text-xs", !warning && "text-ink-secondary")}>{name}</p>
      <div className="text-sm font-medium">{children}</div>
    </div>
  );
}

export function Count({
  label,
  value,
  onChange,
  invalid,
  name,
  wide,
}: {
  label?: string;
  name: string;
  value: number;
  onChange: (n: number) => void;
  invalid?: boolean;
  wide?: boolean;
}) {
  return (
    <div className={cn("max-w-full", wide ? "w-full" : "w-24 max-sm:w-21")}>
      <Input
        label={label}
        aria-label={name}
        inputMode="numeric"
        autoComplete="off"
        aria-invalid={invalid}
        value={Number.isNaN(value) ? "" : String(value)}
        placeholder="0"
        onValueChange={(v) => {
          if (/^\d{0,9}$/.test(v)) onChange(v === "" ? NaN : Number(v));
        }}
      />
    </div>
  );
}

export function DateField({
  name,
  date,
  onChange,
  min,
}: {
  name: string;
  date: string;
  onChange: (next: string) => void;
  min?: string;
}) {
  return (
    <DatePicker
      aria-label={name}
      value={dateOf(date)}
      min={min ? dateOf(min) : undefined}
      onValueChange={(d) => {
        if (d) onChange(localDay(d)!);
      }}
    />
  );
}

export function Submit({
  act,
  detail,
  disabled,
  onConfirm,
}: {
  act: string;
  detail: string;
  disabled: boolean;
  onConfirm: () => void | Promise<void>;
}) {
  return (
    <ConfirmButton
      act={act}
      title={act}
      description={detail}
      disabled={disabled}
      onConfirm={async () => {
        try {
          await onConfirm();
        } catch (error) {
          toast.error(words.confirm.failed);
          throw error;
        }
      }}
    />
  );
}
