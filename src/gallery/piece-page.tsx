import { useEffect, useState, type ComponentType } from "react";
import { useParams } from "react-router-dom";

import { findStack, hasSample, loadSampleText, loadStack, usageLine } from "@/gallery/library";
import { PieceFrame, WidthSwitch, type FrameWidth } from "@/gallery/piece-frame";
import { useMediaQuery } from "@/lib/use-media-query";
import NotFoundPage from "@/shell/not-found-page";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { CodeBlock } from "@/stacks/ui/code-block";
import { CopyButton } from "@/stacks/ui/copy-button";

type Loaded = { slug: string; piece: ComponentType } | { slug: string; error: Error };

/**
 * One base component, running: what it is, the line that uses it, the component
 * itself in a frame that can be narrowed to a tablet or a phone, and the
 * sample that feeds it.
 */
export default function PiecePage() {
  const { slug } = useParams();
  const item = findStack(slug);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [text, setText] = useState<{ slug: string; source: string } | null>(null);
  const [width, setWidth] = useState<FrameWidth>("full");
  // A phone has no wider frame to show.
  const phone = useMediaQuery("(max-width: 639.98px)");

  useEffect(() => {
    if (!item) return;
    let cancelled = false;
    loadStack(item)
      .then((piece) => !cancelled && setLoaded({ slug: item.slug, piece }))
      .catch((reason: unknown) => {
        if (cancelled) return;
        const error = reason instanceof Error ? reason : new Error(String(reason));
        console.error(`[stacks] could not load ${item.slug}`, error);
        setLoaded({ slug: item.slug, error });
      });
    // The sample's text is a nicety: without it the page still shows the piece.
    loadSampleText(item.slug)
      .then((source) => !cancelled && source !== null && setText({ slug: item.slug, source }))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [item]);

  if (!item) return <NotFoundPage />;

  const current = loaded?.slug === item.slug ? loaded : null;
  const sample = text?.slug === item.slug ? text.source : null;
  const line = usageLine(item);
  const unsampled = item.needs && !hasSample(item.slug);

  return (
    <PageBody width="full" className="gap-4">
      <ScreenHeader
        title={item.name}
        back={{ to: "/gallery/components", label: "Base components" }}
        description={item.category}
        actions={phone ? null : <WidthSwitch value={width} onChange={setWidth} />}
      />
      <p className="max-w-3xl text-sm text-ink-secondary">{item.description}</p>
      <div className="flex min-w-0 items-center gap-1">
        <code className="min-w-0 truncate rounded-lg bg-surface-sunken px-3 py-1.5 font-mono text-xs text-ink">{line}</code>
        <CopyButton value={line} size="sm" aria-label="Copy import" />
      </div>
      {unsampled ? (
        <p className="max-w-3xl text-xs text-ink-tertiary">It needs {item.needs?.join(", ")} and has no sample yet, so it is drawn here with no props.</p>
      ) : null}

      <PieceFrame
        slug={item.slug}
        width={width}
        state={!current ? "loading" : "error" in current ? "error" : "ready"}
        error={current && "error" in current ? current.error : undefined}
      >
        {current && "piece" in current ? (
          <div className="flex min-h-64 flex-col items-center justify-center p-6 sm:p-10">
            <current.piece />
          </div>
        ) : null}
      </PieceFrame>

      {sample ? <CodeBlock title={`src/stacks/samples/${item.slug}.tsx`} language="tsx" code={sample} maxHeight={384} className="max-w-none!" /> : null}
    </PageBody>
  );
}
