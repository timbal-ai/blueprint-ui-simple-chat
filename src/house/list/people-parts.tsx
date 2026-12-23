import { BlockHeader } from "@/house/layout/block-header";
import type { ReactNode } from "react";
import { words } from "@/house/locale";
import { num } from "@/house/format";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { cn } from "@/lib/utils";
import "@/styles/people-work.css";

export function PeoplePanel({
  page,
  title,
  primary,
  avatar,
  subtitle,
  end,
  children,
  className,
}: {
  /** Leave the title and outer frame to the page, keeping live figures. */
  page?: boolean;
  title: ReactNode;
  primary?: boolean;
  avatar?: string;
  subtitle?: ReactNode;
  end?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        page ? "people-work min-w-0 space-y-4 text-body text-ink" :
          "people-work min-w-0 space-y-4 rounded-(--r-card) bg-card p-4 text-body text-ink shadow-(--shadow-surface) sm:p-5",
        className,
      )}
    >
      {page ? end && <div className="flex justify-end">{end}</div> : primary ? (
        <BlockHeader
          className="items-center [&>div:first-child]:grow [&>div:first-child]:basis-40 [&>div:last-child]:max-w-full"
          bare
          mark={avatar ? <Avatar name={avatar} size="lg" /> : undefined}
          title={title}
          line={subtitle}
          aside={end}
        />
      ) : (
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-heading font-medium">{title}</h3>
            {subtitle && (
              <p className="mt-1 text-xs text-ink-secondary">{subtitle}</p>
            )}
          </div>
          {end}
        </header>
      )}
      {children}
    </section>
  );
}
export function Person({
  name,
  detail,
  quiet,
}: {
  quiet?: boolean;
  name: string;
  detail?: ReactNode;
}) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar name={name} size={quiet ? "xs" : "sm"} />
      <span className="min-w-0">
        <span
          className={
            quiet
              ? "block text-body text-ink-secondary"
              : "people-subject block text-sm font-medium text-ink"
          }
        >
          {name}
        </span>
        {detail && (
          <span className="block text-xs text-ink-secondary">{detail}</span>
        )}
      </span>
    </span>
  );
}
export function CountTabs({
  items,
  value,
  change,
  underline,
}: {
  items: readonly { id: string; label: string; count: number }[];
  value: string;
  underline?: boolean;
  change: (id: string) => void;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap gap-1.5",
        underline && "people-tabs gap-4 border-b border-hairline",
      )}
    >
      {items.map((i) => (
        <Button
          key={i.id}
          size="sm"
          variant={underline ? "ghost" : "outline"}
          className={cn(
            !underline && i.id === value && "bg-fill! font-medium text-ink",
          )}
          aria-pressed={i.id === value}
          onClick={() => change(i.id)}
        >
          {i.label} <span className="text-xs tabular-nums">{num(i.count)}</span>
        </Button>
      ))}
    </div>
  );
}
export function Meter({ value, max }: { value: number; max: number }) {
  return (
    <span
      aria-hidden
      className="block h-1 w-full overflow-hidden rounded-full bg-fill"
    >
      <span
        className="block h-full rounded-full bg-ink-secondary"
        style={{
          width: `${max > 0 ? Math.max(0, Math.min(100, (value * 100) / max)) : 0}%`,
        }}
      />
    </span>
  );
}
export function Blank() {
  return (
    <p role="status" className="py-6 text-center text-body text-ink-secondary">
      {words.work.people.empty}
    </p>
  );
}
