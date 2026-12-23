import type { ReactNode } from "react";

import { AppLinks } from "@/house/layout/app-links";
import { PageSkeleton, type SkeletonName, type SkeletonPage } from "@/house/layout/page-skeleton";
import { words } from "@/house/locale";
import type { ApiQuery } from "@/lib/api/use-api-query";
import { EmptyState, type EmptyStateAction } from "@/stacks/ui/empty-state";

export interface PageStateEmpty {
  title: ReactNode;
  description?: ReactNode;
  /** The first thing to do: "New invoice". */
  action?: EmptyStateAction;
}

/**
 * The three states of a read, said the house's way, so a page writes only
 * the fourth: the boxes of the page while it loads, an error with its retry
 * when it failed, the first use when there is nothing yet. What was on screen
 * stays on screen through a failed refresh.
 *
 *   <PageState query={invoices} skeleton="record" empty={{ title: "No invoices yet" }} isEmpty={(rows) => rows.length === 0}>
 *     {(rows) => <TablePanel rows={rows} … />}
 *   </PageState>
 */
export function PageState<T>({
  query,
  skeleton = "page",
  empty,
  isEmpty,
  children,
}: {
  query: Pick<ApiQuery<T>, "data" | "isLoading" | "error" | "refresh">;
  skeleton?: SkeletonName | SkeletonPage;
  empty?: PageStateEmpty;
  /** When the answer counts as nothing yet. Without it only a missing answer does. */
  isEmpty?: (data: T) => boolean;
  children: (data: T) => ReactNode;
}) {
  if (query.data === undefined) {
    if (query.error) {
      return (
        <EmptyState
          variant="error"
          className="mx-auto"
          title={words.layout.failed}
          description={query.error.message || words.layout.failedHint}
          primaryAction={{ label: words.layout.retry, onClick: query.refresh }}
        />
      );
    }
    return <PageSkeleton page={skeleton} />;
  }
  if (empty && isEmpty?.(query.data)) {
    return <AppLinks><EmptyState variant="first-use" className="mx-auto" title={empty.title} description={empty.description} primaryAction={empty.action} /></AppLinks>;
  }
  return <>{children(query.data)}</>;
}
