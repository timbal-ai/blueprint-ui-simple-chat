import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";

import { ErrorBoundary } from "@/house/layout/error-boundary";
import { words } from "@/house/locale";
import { PageBody } from "@/shell/page-body";
import { EmptyState } from "@/stacks/ui/empty-state";

/**
 * Around every page: a screen that throws shows the error state in the
 * sheet, with the rail, the header and the copilot still there. Moving to
 * another screen clears it.
 */
export function PageBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary
      name="page"
      resetKey={pathname}
      fallback={(retry) => (
        <PageBody width="full">
          <EmptyState
            variant="error"
            title={words.layout.screenFailed}
            description={words.layout.screenFailedText}
            primaryAction={{ label: words.layout.retry, onClick: retry }}
            className="mx-auto"
          />
        </PageBody>
      )}
    >
      {children}
    </ErrorBoundary>
  );
}

/** Around the whole app: the last resort, when the failure is outside any screen. */
export function AppBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      fallback={() => (
        <div className="grid min-h-dvh place-items-center bg-card p-6">
          <EmptyState
            variant="error"
            title={words.layout.appFailed}
            description={words.layout.appFailedText}
            primaryAction={{ label: words.layout.reload, onClick: () => window.location.reload() }}
          />
        </div>
      )}
    >
      {children}
    </ErrorBoundary>
  );
}
