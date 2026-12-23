import { useId, useState, type ReactNode } from "react";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";

export interface FigureProps {
  label: string;
  className?: string;
}

export function Figure({ label, className, children, action }: FigureProps & { children: ReactNode; action?: ReactNode }) {
  return (
    <section
      aria-label={label}
      className={cn(
        "@container w-full min-w-0 space-y-4 rounded-(--r-card) bg-card p-4 text-body text-ink tabular-nums shadow-(--shadow-surface) wrap-anywhere",
        className,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-heading font-medium">{label}</h3>
        {action}
      </header>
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
    <Button className="min-h-11" variant="primary" loading={busy} disabled={disabled || before === after} onClick={() => void save(after)}>
      {label}
    </Button>
  );
}

/** A single focus stop for synchronised plots. Text is also visible outside the slider. */
export function PlotCursor({
  label,
  reading,
  index,
  count,
  pick,
  children,
  centered,
}: {
  label: string;
  reading: string;
  index: number;
  count: number;
  pick: (index: number) => void;
  children: ReactNode;
  centered?: boolean;
}) {
  function point(element: HTMLElement, x: number) {
    const box = element.getBoundingClientRect();
    const fraction = (x - box.left) / box.width;
    pick(Math.max(0, Math.min(count - 1, centered ? Math.floor(fraction * count) : Math.round(fraction * (count - 1)))));
  }
  return (
    <div
      role="slider"
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={count}
      aria-valuenow={index + 1}
      aria-valuetext={reading}
      tabIndex={0}
      className="relative touch-pan-y cursor-crosshair rounded-md outline-none select-none focus-visible:ring focus-visible:ring-brand"
      onPointerDown={(event) => point(event.currentTarget, event.clientX)}
      onPointerMove={(event) => point(event.currentTarget, event.clientX)}
      onKeyDown={(event) => {
        const keys: Record<string, number> = {
          Home: 0,
          End: count - 1,
          ArrowRight: index + 1,
          ArrowLeft: index - 1,
          ArrowUp: index + 1,
          ArrowDown: index - 1,
        };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        pick(Math.max(0, Math.min(count - 1, keys[event.key])));
      }}
    >
      {children}
    </div>
  );
}
