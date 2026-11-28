import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Info, TriangleAlert, X } from "@/ui/icons";
import type { Tone } from "@/ui/tone";

/**
 * A notice that belongs to a region of the page (timbal-platform
 * `packages/chat/src/ui/alert.tsx`): a soft tinted banner in the 5px frame,
 * one line or two. It stays until its cause is gone or it is dismissed. The
 * result of an action the reader just took is a toast instead.
 */
function Alert({
  tone = "info",
  icon,
  onDismiss,
  className,
  children,
}: {
  tone?: Tone;
  /** Replaces the tone's mark. */
  icon?: ReactNode;
  /** Adds the dismiss control. */
  onDismiss?: () => void;
  className?: string;
  children: ReactNode;
}) {
  const Mark = tone === "danger" || tone === "warning" ? TriangleAlert : Info;
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      data-slot="alert"
      data-tone={tone}
      className={cn(
        "flex items-center gap-3 rounded-xl border-5 border-(--frame-ring) bg-tone-bg px-4 py-2.5 text-sm text-tone-fg",
        className,
      )}
    >
      <span className="flex shrink-0 text-tone-dot">{icon ?? <Mark className="size-4" />}</span>
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss ? (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onDismiss}
          className="flex shrink-0 rounded-sm text-tone-fg/60 outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:text-tone-fg focus-visible:shadow-(--shadow-focus)"
        >
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  );
}

export { Alert };
