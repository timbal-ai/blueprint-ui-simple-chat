import type { ReactNode } from "react";

import type { BlockEmpty, BlockError } from "@/blocks/state";
import { EmptyState, ErrorState } from "@/ui/state";

/**
 * The one switch every block uses to decide what to draw. Precedence: error,
 * then loading (the block's own skeleton), then empty, then the content.
 */
export function BlockStates({
  loading,
  error,
  empty,
  isEmpty,
  skeleton,
  children,
}: {
  loading?: boolean;
  error?: BlockError | null;
  empty?: BlockEmpty;
  /** True when there are no items to show. */
  isEmpty: boolean;
  /** The block's shape while it loads. */
  skeleton: ReactNode;
  children: ReactNode;
}) {
  if (error) return <ErrorState message={error.message} onRetry={error.onRetry} />;
  if (loading) {
    return (
      <div aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading</span>
        {skeleton}
      </div>
    );
  }
  if (isEmpty) {
    return (
      <EmptyState
        title={empty?.title ?? "Nothing here yet"}
        description={empty?.description}
        action={empty?.action}
      />
    );
  }
  return children;
}
