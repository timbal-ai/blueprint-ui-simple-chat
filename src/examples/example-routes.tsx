import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import NotFoundPage from "@/shell/not-found-page";
import { PageFallback } from "@/shell/page-fallback";

const ReportsPage = lazy(() => import("@/examples/reports/reports-page"));

/**
 * The example screens, under `/examples`. They show how far apart the same
 * pieces land when the first job differs. Mounted only in a showcase build;
 * a product never imports from this folder.
 */
export default function ExampleRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="reports" element={<ReportsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
