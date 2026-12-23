import { BlockHeader } from "@/house/layout/block-header";
import type { ReactNode } from "react";
import { FileText } from "@/house/icons";
import { cn } from "@/lib/utils";
import "@/styles/file-workspace.css";
import type { FilePiece } from "./actions";

export function Workspace({
  page,
  label,
  subtitle,
  className,
  busy,
  children,
  meta,
  attention,
  action,
  icon = <FileText className="size-4" />,
}: Omit<FilePiece, "subtitle"> & {
  subtitle?: ReactNode;
  /** Keep document metadata but leave the title and frame to the page. */
  page?: boolean;
  busy?: boolean;
  children: ReactNode;
  meta?: ReactNode;
  icon?: ReactNode;
  attention?: boolean;
  action?: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      aria-busy={busy}
      className={cn(
        "@container w-full min-w-0 rounded-(--r-card) bg-card text-body text-ink shadow-(--shadow-surface) wrap-anywhere",
        page && "rounded-none bg-transparent shadow-none",
        className,
      )}
    >
      <BlockHeader
        page={page}
        className={page ? undefined : "px-5 pt-5 @lg:px-6 @lg:pt-6"}
        title={label}
        mark={icon}
        line={subtitle}
        aside={action}
        state={
          meta && (
            <span
              role="status"
              className={cn(
                "rounded-lg px-2 py-1 text-xs tabular-nums",
                attention ? "bg-warning-chip text-warning-chip-on" : "bg-surface-sunken text-ink-secondary",
              )}
            >
              {meta}
            </span>
          )
        }
      />
      <fieldset disabled={busy} className={cn("file-workspace flex min-w-0 flex-col gap-4", page ? "pt-4" : "p-5 @lg:px-6 @lg:pb-6")}>
        {children}
      </fieldset>
    </section>
  );
}

export function FileActions({ children }: { children: ReactNode }) {
  return <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-hairline pt-4">{children}</footer>;
}
