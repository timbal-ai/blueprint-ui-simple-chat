import type { ReactNode } from "react";
import type { ArtifactRendererProps, ChartArtifact, QuestionArtifact, TableArtifact } from "@timbal-ai/timbal-react";

import { asBroken, asJson, checkedArtifact } from "@/chat/thread/artifact-shape";
import { ChartArtifactRenderer, JsonArtifactRenderer, TableArtifactRenderer } from "@/chat/thread/artifacts";
import { QuestionArtifactView } from "@/chat/thread/question";
import { ErrorBoundary } from "@/house/layout/error-boundary";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";

/** One artifact that could not be drawn, with a way to try again. The rest of the thread stays. */
function ArtifactFailed({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="my-1 flex items-center gap-3 rounded-2xl border border-hairline bg-card px-4 py-3 text-sm text-ink-secondary">
      <span className="min-w-0 flex-1">{words.chat.artifactFailed}</span>
      <Button variant="secondary" size="xs" onClick={retry}>
        {words.layout.retry}
      </Button>
    </div>
  );
}

function Contained({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary name="artifact" fallback={(retry) => <ArtifactFailed retry={retry} />}>
      {children}
    </ErrorBoundary>
  );
}

/**
 * The thread's renderers, each behind its shape check (`artifact-shape.ts`)
 * and its own error boundary. An artifact that is not the shape its type
 * promises is shown as the data it is, never drawn half-read.
 */
export function GuardedQuestion({ artifact }: ArtifactRendererProps) {
  const checked = checkedArtifact(artifact);
  return <Contained>{checked?.type === "question" ? <QuestionArtifactView artifact={checked as QuestionArtifact} /> : <JsonArtifactRenderer artifact={asBroken(artifact)} />}</Contained>;
}

export function GuardedChart({ artifact }: ArtifactRendererProps) {
  const checked = checkedArtifact(artifact);
  return <Contained>{checked?.type === "chart" ? <ChartArtifactRenderer artifact={checked as ChartArtifact} /> : <JsonArtifactRenderer artifact={asBroken(artifact)} />}</Contained>;
}

export function GuardedTable({ artifact }: ArtifactRendererProps) {
  const checked = checkedArtifact(artifact);
  return <Contained>{checked?.type === "table" ? <TableArtifactRenderer artifact={checked as TableArtifact} /> : <JsonArtifactRenderer artifact={asBroken(artifact)} />}</Contained>;
}

/** The JSON view, and the fallback for every type the thread does not draw as itself: `html` and `ui` included. */
export function GuardedJson({ artifact }: ArtifactRendererProps) {
  return (
    <Contained>
      <JsonArtifactRenderer artifact={asJson(artifact)} />
    </Contained>
  );
}
