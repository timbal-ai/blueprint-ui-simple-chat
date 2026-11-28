import { lazy, Suspense } from "react";
import type { ArtifactRendererProps, ChartArtifact } from "@timbal-ai/timbal-react";

import { Skeleton } from "@/ui/skeleton";

const ChartArtifactView = lazy(() =>
  import("@/blocks/chat-thread/chart-artifact").then((module) => ({ default: module.ChartArtifactView })),
);

/**
 * The chart renderer for the thread, loaded when the first chart shows up: a
 * conversation without one never downloads the charting library.
 */
export function ChartArtifactSlot(props: ArtifactRendererProps<ChartArtifact>) {
  return (
    <Suspense fallback={<Skeleton className="my-3 h-72 w-full rounded-xl" />}>
      <ChartArtifactView {...props} />
    </Suspense>
  );
}
