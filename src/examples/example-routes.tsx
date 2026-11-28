import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import NotFoundPage from "@/shell/not-found-page";
import { PageFallback } from "@/shell/page-fallback";

const ApprovalsPage = lazy(() => import("@/examples/approvals/approvals-page"));
const BookingsPage = lazy(() => import("@/examples/bookings/bookings-page"));
const DispatchPage = lazy(() => import("@/examples/dispatch/dispatch-page"));
const PeoplePage = lazy(() => import("@/examples/people/people-page"));
const PipelinePage = lazy(() => import("@/examples/pipeline/pipeline-page"));
const ReportsPage = lazy(() => import("@/examples/reports/reports-page"));

/**
 * The example screens, under `/examples`: six first jobs, six different
 * screens out of the same pieces. They are there to be looked at, not
 * copied: a product's screen starts from its own first job and an archetype.
 * Mounted only in a showcase build; a product never imports from this folder.
 */
export default function ExampleRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="approvals" element={<ApprovalsPage />} />
        <Route path="pipeline" element={<PipelinePage />} />
        <Route path="dispatch" element={<DispatchPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="people" element={<PeoplePage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
