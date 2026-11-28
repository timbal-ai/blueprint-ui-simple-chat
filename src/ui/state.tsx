import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { TriangleAlert } from "@/ui/icons";

/** The soft round well a state's glyph sits in (the platform's `IconWell`, 40px). */
function Well({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="mb-4 inline-flex size-10 items-center justify-center rounded-full border border-hairline bg-surface-sunken text-ink-secondary shadow-(--shadow-float) [&_svg]:size-4"
    >
      {children}
    </span>
  );
}

/**
 * What a region says when there is nothing to show (timbal-platform
 * `packages/chat/src/ui/empty-state.tsx`): a title, one line of help, and at
 * most one way out. Centred in the space the content would take.
 */
function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  /** A small glyph in a well. Leave it out inside a compact region. */
  icon?: ReactNode;
  title: string;
  description?: string;
  /** Usually the button that creates the first item, or clears the filters. */
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-slot="empty-state"
      className={cn("flex min-h-40 flex-col items-center justify-center px-6 py-10 text-center", className)}
    >
      {icon ? <Well>{icon}</Well> : null}
      <h3 className="text-sm font-medium text-ink-strong">{title}</h3>
      {description ? <p className="mt-1 max-w-sm text-sm text-pretty text-ink-tertiary">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

/**
 * What a region says when its data could not be loaded or saved: the message,
 * and "Try again" when the caller can retry. Announced as an alert.
 */
function ErrorState({
  message,
  onRetry,
  className,
}: {
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      data-slot="error-state"
      className={cn("flex min-h-40 flex-col items-center justify-center px-6 py-10 text-center", className)}
    >
      <Well>
        <TriangleAlert />
      </Well>
      <p className="max-w-sm text-sm text-pretty text-ink">{message}</p>
      {onRetry ? (
        <Button size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

export { EmptyState, ErrorState };
