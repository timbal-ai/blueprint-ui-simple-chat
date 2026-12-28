import { useEffect, useState, type ComponentType } from "react";
import { useParams } from "react-router-dom";

import { findHouse, houseUsage, loadHouseSample, loadHouseSampleText } from "@/gallery/house";
import { InlineCode } from "@/gallery/inline-code";
import { PieceFrame, WidthSwitch, type FrameWidth } from "@/gallery/piece-frame";
import { HOUSE_JOBS } from "@/house/catalog";
import { useMediaQuery } from "@/lib/use-media-query";
import NotFoundPage from "@/shell/not-found-page";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { CodeBlock } from "@/stacks/ui/code-block";
import { CopyButton } from "@/stacks/ui/copy-button";

type Loaded = { slug: string; piece: ComponentType } | { slug: string; error: Error };

/**
 * One house piece, running from its sample: what it does, the line that
 * imports it, the piece in a frame that narrows to a tablet or a phone, and
 * the sample's source to copy from.
 */
export default function HousePiecePage() {
  const { slug } = useParams();
  const piece = findHouse(slug);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [text, setText] = useState<{ slug: string; source: string } | null>(null);
  const [width, setWidth] = useState<FrameWidth>("full");
  // A phone has no wider frame to show.
  const phone = useMediaQuery("(max-width: 639.98px)");

  useEffect(() => {
    if (!piece?.sample) return;
    let cancelled = false;
    loadHouseSample(piece)
      .then((loadedPiece) => !cancelled && setLoaded({ slug: piece.slug, piece: loadedPiece }))
      .catch((reason: unknown) => !cancelled && setLoaded({ slug: piece.slug, error: reason instanceof Error ? reason : new Error(String(reason)) }));
    loadHouseSampleText(piece)
      .then((source) => !cancelled && source !== null && setText({ slug: piece.slug, source }))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [piece]);

  if (!piece?.sample) return <NotFoundPage />;

  const current = loaded?.slug === piece.slug ? loaded : null;
  const sample = text?.slug === piece.slug ? text.source : null;
  const line = houseUsage(piece);

  return (
    <PageBody width="full" className="gap-4">
      <ScreenHeader
        title={piece.name}
        back={{ to: "/gallery/house", label: "House shelf" }}
        description={HOUSE_JOBS[piece.job]}
        actions={phone ? null : <WidthSwitch value={width} onChange={setWidth} />}
      />
      <p className="max-w-3xl text-sm text-ink-secondary">
        <InlineCode text={piece.does} />
      </p>
      <div className="flex min-w-0 items-center gap-1">
        <code className="min-w-0 truncate rounded-lg bg-surface-sunken px-3 py-1.5 font-mono text-xs text-ink">{line}</code>
        <CopyButton value={line} size="sm" aria-label="Copy import" />
      </div>
      <PieceFrame
        slug={piece.slug}
        width={width}
        state={!current ? "loading" : "error" in current ? "error" : "ready"}
        error={current && "error" in current ? current.error : undefined}
      >
        {current && "piece" in current ? (
          // The frame is the sample's page column, so what answers to the page's width answers to the frame's.
          <div className="@container/page flex min-h-64 flex-col p-4 sm:p-6">
            <current.piece />
          </div>
        ) : null}
      </PieceFrame>
      {sample ? <CodeBlock title={`src/gallery/house/${piece.slug}.tsx`} language="tsx" code={sample} maxHeight={480} className="max-w-none!" /> : null}
    </PageBody>
  );
}
