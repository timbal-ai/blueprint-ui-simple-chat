import { BlockHeader } from "@/house/layout/block-header";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AvatarStack } from "@/stacks/ui/avatar-stack";

export function StartLayout({
  children,
  side,
  split,
  wide,
  heading,
}: {
  children: ReactNode;
  side: ReactNode;
  split?: boolean;
  wide?: boolean;
  heading?: ReactNode;
}) {
  return (
    <section className="min-w-0 text-body text-ink wrap-anywhere max-sm:[&_button:not([role])]:min-h-11!">
      {heading && <div className="mb-4 flex flex-wrap items-center justify-between gap-3">{heading}</div>}
      <div
        className={cn("flex min-w-0 flex-col md:flex-row", split ? "gap-4" : "rounded-(--r-card) bg-card shadow-(--shadow-surface)")}
      >
        <div
          className={cn("flex min-w-0 flex-1 flex-col gap-5 p-4 sm:p-6", split && "rounded-(--r-card) border border-hairline bg-card")}
        >
          {children}
        </div>
        <aside
          className={cn(
            split
              ? "contents min-w-0 flex-col gap-4 md:flex"
              : "flex min-w-0 flex-col gap-5 rounded-b-(--r-card) bg-surface-sunken px-4 py-5 sm:px-6 md:rounded-l-none md:rounded-r-(--r-card)",
            wide ? "md:w-2/5" : "md:w-64",
          )}
        >
          {side}
        </aside>
      </div>
    </section>
  );
}

export function NoticeTitle({ icon, title, detail }: { icon: ReactNode; title: ReactNode; detail: ReactNode }) {
  return <BlockHeader mark={icon} title={title} line={<span className="mt-1 block text-sm">{detail}</span>} />;
}
export function Caption({ title, detail }: { title: ReactNode; detail?: ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className="text-heading font-medium">{title}</h3>
      {detail && <div className="mt-1 text-body text-ink-secondary">{detail}</div>}
    </div>
  );
}

export function People({ names }: { names: readonly string[] }) {
  return <AvatarStack size={24} people={names.map((name) => ({ name }))} />;
}

export function Distribution({ values, total, extra }: { values: number[]; total?: number; extra?: number }) {
  const max = Math.max(
    1,
    total ?? 0,
    values.reduce((a, b) => a + b, 0),
  );
  return (
    <div aria-hidden className="flex h-2 overflow-hidden rounded-full bg-fill">
      {values.map((n, i) => (
        <span
          key={i}
          className="border-r border-card bg-ink motion-safe:transition-all"
          style={{ width: `${(100 * n) / max}%`, opacity: Math.max(0.15, 0.85 - i * 0.2) }}
        />
      ))}
      {extra && extra > 0 ? (
        <span className="rounded-r-full border border-brand bg-brand-tint" style={{ width: `${(100 * extra) / max}%` }} />
      ) : null}
    </div>
  );
}
