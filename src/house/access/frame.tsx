import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Frame({ title, detail, children, narrow }: { title: string; detail?: ReactNode; children: ReactNode; narrow?: boolean }) {
  return (
    <section aria-label={title} className={cn(
      "@container mx-auto grid w-full min-w-0 gap-4 rounded-(--r-card) bg-card p-5 text-body text-ink shadow-(--shadow-surface) wrap-anywhere",
      "max-sm:[&_button]:min-h-11! max-sm:[&_.form-line]:min-h-11! max-sm:[&_label]:has-[input[type=checkbox]]:min-h-11",
      narrow ? "max-w-sm" : "max-w-xl",
    )}>
      <header className="grid gap-1">
        <h2 className="text-heading font-medium">{title}</h2>
        {detail && <p className="text-ink-secondary">{detail}</p>}
      </header>
      {children}
    </section>
  );
}

export function Line({ label, detail, children }: { label: ReactNode; detail?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
      <div className="min-w-28 flex-1">
        <div className="font-medium">{label}</div>
        {detail && <div className="text-xs text-ink-secondary">{detail}</div>}
      </div>
      {children}
    </div>
  );
}
