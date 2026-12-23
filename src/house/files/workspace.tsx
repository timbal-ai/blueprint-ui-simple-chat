import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import "@/styles/file-workspace.css";
import type { FilePiece } from "./actions";

export function Workspace({ label, className, busy, children, meta }: FilePiece & { busy?: boolean; children: ReactNode; meta?: ReactNode }) {
  return (
    <section aria-label={label} aria-busy={busy} className={cn("@container min-w-0 rounded-(--r-card) bg-card text-body text-ink shadow-(--shadow-surface) wrap-anywhere", className)}>
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-3">
        <h3 className="text-heading font-medium">{label}</h3>
        {meta && <span className="text-xs text-ink-secondary tabular-nums">{meta}</span>}
      </header>
      <fieldset disabled={busy} className="file-workspace flex min-w-0 flex-col gap-4 p-4">{children}</fieldset>
    </section>
  );
}

export function FileActions({ children }: { children: ReactNode }) {
  return <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-hairline pt-3">{children}</footer>;
}
