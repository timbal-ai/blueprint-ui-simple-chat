import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/house/state/status-badge";
import { BlockHeader } from "@/house/layout/block-header";

export function PlanningFrame({
  page,
  label,
  detail,
  status,
  state,
  icon,
  attention,
  children,
  className,
}: {
  /** Leave the title and frame to the page. */
  page?: boolean;
  label: string;
  detail?: ReactNode;
  status?: ReactNode;
  state?: ReactNode;
  icon?: ReactNode;
  attention?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label={label}
      className={cn(
        "@container grid min-w-0 grid-cols-1 gap-5 rounded-(--r-card) bg-card p-4 text-body text-ink shadow-(--shadow-surface) max-sm:[&_button:not([role=switch],[data-counter]_button)]:min-h-11!",
        page && "rounded-none bg-transparent p-0 shadow-none",
        className,
      )}
    >
      <BlockHeader
        page={page}
        title={label}
        mark={icon}
        line={detail}
        className="[&>div]:max-w-full"
        state={
          state ??
          (typeof status === "string" && (
            <span aria-live="polite">
              <StatusBadge tone={attention ? "warning" : "neutral"}>{status}</StatusBadge>
            </span>
          ))
        }
        aside={
          typeof status !== "string" &&
          status && (
            <div aria-live="polite" className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
              {status}
            </div>
          )
        }
      />
      {children}
    </section>
  );
}
