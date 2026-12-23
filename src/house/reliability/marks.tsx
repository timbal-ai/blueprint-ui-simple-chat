import type { ReactNode } from "react";
import { BlockHeader, type BlockHeaderProps } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";
import { ChevronDown, ChevronUp } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/house/state/status-badge";
import type { IconComponent } from "@/house/icons";
import "@/styles/reliability-actions.css";

export function Tile({ icon: Icon }: { icon: IconComponent }) {
  return (
    <span aria-hidden className="inline-grid size-8 shrink-0 place-items-center rounded-lg bg-surface-sunken text-ink-secondary">
      <Icon className="size-4" />
    </span>
  );
}

export function ReliabilityBlock({ children, className, ...header }: BlockHeaderProps & { children: ReactNode }) {
  return (
    <section
      className={cn(
        "reliability-actions @container flex min-w-0 flex-col gap-4 rounded-(--r-card) bg-card p-5 text-body text-ink shadow-(--shadow-surface)",
        header.page && "rounded-none bg-transparent p-0 shadow-none sm:p-0",
        className,
      )}
    >
      <BlockHeader
        {...header}
        className={cn("[&_h2+p]:mt-1 [&_p]:wrap-anywhere", header.aside && "flex-nowrap items-center gap-x-2")}
      />
      {children}
    </section>
  );
}

export function Disclosure({
  label,
  open,
  onChange,
  icon = ChevronDown,
}: {
  label: string;
  open: boolean;
  onChange: (value: boolean) => void;
  icon?: IconComponent;
}) {
  const Icon = open ? ChevronUp : icon;
  return (
    <GlyphButton
      label={open ? `${words.work.reliability.monitor.fewer} · ${label}` : label}
      aria-expanded={open}
      onClick={() => onChange(!open)}
    >
      <Icon aria-hidden className="size-4" />
    </GlyphButton>
  );
}

export function ReadingBadge({ rank, children }: { rank: number; children: ReactNode }) {
  return (
    <StatusBadge tone={rank === 2 ? "danger" : rank ? "warning" : "success"} className={rank === 2 ? "reliability-failed" : undefined}>
      {children}
    </StatusBadge>
  );
}
