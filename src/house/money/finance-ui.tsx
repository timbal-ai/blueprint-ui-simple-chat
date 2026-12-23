import type { ReactNode } from "react";
import { RecordLink } from "@/lib/record-link";
import { cn } from "@/lib/utils";
import { type IconComponent, FileLines, EyeOn, EyeSlash } from "@/house/icons";
import { words } from "@/house/locale";
import { BlockHeader } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";
import { StatusBadge } from "@/house/state/status-badge";
import { LOCALE } from "@/house/format";
import { Input } from "@/stacks/ui/input";
import type { Account } from "./ledger";

export function Desk({ label, className, children }: Account & { children: ReactNode }) {
  return (
    <section
      aria-label={label}
      className={cn(
        "@container min-w-0 space-y-4 text-body text-ink tabular-nums wrap-anywhere max-sm:[&_button]:min-h-11! max-sm:[&_.form-field]:min-h-11! max-sm:[&_.choice-segments]:h-12! [&_button]:max-w-full [&_button]:whitespace-normal",
        className,
      )}
    >
      {children}
    </section>
  );
}
export function Surface({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("min-w-0 rounded-(--r-card) bg-card p-4 shadow-(--shadow-surface) @md:p-5", className)}>{children}</div>;
}
export function Head({
  title,
  page,
  className,
  note,
  icon: Icon = FileLines,
  children,
  actions,
}: {
  title: ReactNode;
  /** Keep the period and actions when the screen supplies the title. */
  page?: boolean;
  className?: string;
  note?: ReactNode;
  icon?: IconComponent;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  if (page) return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-body text-ink-secondary">{note}</p>
      <div className="flex items-center gap-2">{actions}</div>
    </div>
  );
  return <BlockHeader className={className} title={title} mark={<Icon />} line={note} state={children} aside={actions} />;
}

/** The row opens the page directly where the preview cannot sit beside it. */
export function PreviewRow({ href, children, ...props }: {
  href?: string;
  type?: "button";
  children: ReactNode;
  className: string;
  "aria-pressed": boolean;
  onClick: () => void;
}) {
  return href
    ? <RecordLink to={href} className={props.className}>{children}</RecordLink>
    : <button {...props}>{children}</button>;
}
const decimal = new Intl.NumberFormat(LOCALE).formatToParts(1.1).find((part) => part.type === "decimal")?.value;
/** One size for the whole amount: only its cents step back, by colour. */
export function Money({ value }: { value: string }) {
  const start = value.search(/\p{N}/u);
  const point = decimal && start >= 0 ? value.indexOf(decimal, start) : -1;
  if (point < 0) return <span className="tabular-nums">{value}</span>;
  return (
    <span className="tabular-nums">
      {value.slice(0, point)}
      <span className="text-ink-tertiary">{value.slice(point)}</span>
    </span>
  );
}
/** Preserve the exact editable string and caret while focused. */
export function MoneyInput({
  label,
  raw,
  display,
  set,
  error,
  centered,
}: {
  label: string;
  raw: string;
  display: string;
  set: (next: string) => void;
  error?: string;
  centered?: boolean;
}) {
  return (
    <div className="space-y-2">
      <div className="text-body text-ink-secondary">{label}</div>
      <div
        className={cn(
          "group/amount relative [&_input]:font-medium",
          centered ? "[&_input]:text-display! [&_input]:text-center [&_.form-field]:h-16!" : "[&_input]:text-figure! [&_.form-field]:h-12!",
          !error && "[&_input:not(:focus)]:text-transparent!",
        )}
      >
        <Input aria-label={label} inputMode="decimal" autoComplete="off" value={raw} onValueChange={set} error={error} />
        {!error && (
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 flex items-center overflow-hidden px-3 font-medium group-focus-within/amount:hidden",
              centered ? "justify-center text-display" : "text-figure",
            )}
          >
            <Money value={display} />
          </div>
        )}
      </div>
    </div>
  );
}
export function Fact({
  label,
  value,
  note,
  size = "figure",
  money = true,
}: {
  label: ReactNode;
  value: ReactNode;
  note?: ReactNode;
  size?: "figure" | "large" | "display";
  money?: boolean;
}) {
  return (
    <div className="min-w-0 space-y-1">
      <div className="text-xs text-ink-secondary">{label}</div>
      <div
        className={cn(
          "font-medium tracking-tight tabular-nums",
          size === "display" ? "text-display" : size === "large" ? "text-2xl" : "text-figure",
        )}
      >
        {money && typeof value === "string" ? <Money value={value} /> : value}
      </div>
      {note && <div className="text-xs text-ink-secondary">{note}</div>}
    </div>
  );
}
export function Flag({ children, alert }: { children: ReactNode; alert?: boolean }) {
  return <StatusBadge tone={alert ? "warning" : "neutral"}>{children}</StatusBadge>;
}
export function Visibility({ hidden, change }: { hidden: boolean; change: (v: boolean) => void }) {
  const Icon = hidden ? EyeSlash : EyeOn;
  return (
    <GlyphButton label={hidden ? words.work.money.desk.show : words.work.money.desk.hide} onClick={() => change(!hidden)}>
      <Icon className="size-4" />
    </GlyphButton>
  );
}
