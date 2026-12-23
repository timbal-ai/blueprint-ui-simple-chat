import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * A column of settings for what is on screen, the column beside a report:
 * titled sections parted by a line, a small grey title and at its right an
 * optional action (a plus to add). No card inside: the column is the card.
 * `bare` drops the card for a sheet that already is one.
 *
 *   <ControlList>
 *     <ControlSection title="Metrics">…checkboxes…</ControlSection>
 *     <ControlSection title="Chart">…</ControlSection>
 *   </ControlList>
 */
export function ControlList({ children, bare = false, label, className }: { children: ReactNode; bare?: boolean; label?: string; className?: string }) {
  return (
    <section aria-label={label} className={cn("flex min-w-0 flex-col divide-y divide-hairline", !bare && "rounded-(--r-card) bg-card shadow-(--shadow-surface)", className)}>
      {children}
    </section>
  );
}

export function ControlSection({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 px-4 py-3">
      <div className="flex min-h-6 items-center justify-between gap-2">
        <h3 className="text-xs font-medium text-ink-secondary">{title}</h3>
        {action}
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}
