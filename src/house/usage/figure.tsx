import { BlockHeader } from "@/house/layout/block-header";
import { ArrowDownRight, ArrowUpRight } from "@/house/icons";
import "@/styles/charts.css";
import { useId, useState, type ReactNode } from "react";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";

export function FigureChange({
  difference,
  lower = false,
  children,
}: {
  difference: number;
  lower?: boolean;
  children: ReactNode;
}) {
  const Arrow = difference > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className="chart-change inline-flex items-center gap-0.5 align-middle text-xs font-medium"
      data-good={difference === 0 ? undefined : difference < 0 === lower}
    >
      {difference !== 0 && <Arrow aria-hidden className="size-4" />}
      {children}
    </span>
  );
}
export interface FigureProps {
  label: string;
  className?: string;
}

export function Figure({
  label,
  className,
  children,
  action,
  mark,
  state,
  line,
  page,
  section,
}: FigureProps & {
  mark?: ReactNode;
  state?: ReactNode;
  line?: ReactNode;
  /** Leave the title to the page and keep the live figures. */
  page?: boolean;
  section?: boolean;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      className={cn(
        "@container w-full min-w-0 space-y-4 rounded-(--r-card) bg-card p-5 text-body text-ink tabular-nums shadow-(--shadow-surface) wrap-anywhere",
        page && "rounded-none bg-transparent p-0 shadow-none",
        className,
      )}
    >
      {section ? (
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-heading font-medium">
              {mark && <span aria-hidden className="shrink-0 text-ink-secondary [&_svg]:size-4">{mark}</span>}
              {label}
            </h3>
            {line && <p className="text-xs text-ink-secondary">{line}</p>}
          </div>
          {action}
        </header>
      ) : (
        <BlockHeader page={page} title={label} line={line} mark={mark} state={state} aside={action} />
      )}
      {children}
    </section>
  );
}

export function SaveChange<T>({
  before,
  after,
  onSave,
  reset,
  label,
  disabled,
}: {
  before: T;
  after: T;
  onSave: (next: T) => void | Promise<void>;
  reset: () => void;
  label: string;
  disabled?: boolean;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const say = words.work.usage.common;
  async function save(next: T, undo = false) {
    setBusy(true);
    try {
      await onSave(next);
      reset();
      if (!undo) toast.success(say.saved, { id, action: { label: say.undo, onClick: () => void save(before, true) } });
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Button
      className="min-h-11"
      variant="primary"
      loading={busy}
      disabled={disabled || before === after}
      onClick={() => void save(after)}
    >
      {label}
    </Button>
  );
}
