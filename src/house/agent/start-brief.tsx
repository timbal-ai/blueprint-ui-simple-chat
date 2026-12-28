import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { ArrowRight } from "@/house/icons";
import { cn } from "@/lib/utils";
import "@/styles/start-page.css";

export interface BriefPoint {
  id: string;
  /** One whole sentence, its figure or name in `<strong>`: `<>Port took <strong>€4,180</strong>, a third over a normal Friday.</>` */
  text: ReactNode;
  /** What to do about it, and where. A sentence nobody can act on has none. */
  act?: { label: string; to: string };
  /** A small picture that proves it: a sparkline, a few marks, a photo. No frame and no title of its own. */
  proof?: ReactNode;
}

/**
 * The day told in sentences, for the `brief` opening of `StartPage`: what a person who has one minute reads
 * from top to bottom, each point with its proof beside it and its act under it. Three to six points, the one
 * that matters most first; the text is worked out from the data.
 */
export function StartBrief({ points, className }: { points: readonly BriefPoint[]; className?: string }) {
  return (
    <ol className={cn("start-brief", className)}>
      {points.map((point) => (
        <li key={point.id}>
          <div className="flex min-w-0 flex-col items-start gap-1.5">
            <p className="text-xl text-pretty text-ink-secondary [&_strong]:font-semibold [&_strong]:text-ink-strong">{point.text}</p>
            {point.act ? (
              <Link to={point.act.to} className="inline-flex items-center gap-1 rounded-lg text-body font-medium text-brand-ink outline-none hover:underline focus-visible:shadow-(--shadow-focus)">
                {point.act.label}
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            ) : null}
          </div>
          {point.proof ? <div className="start-proof">{point.proof}</div> : null}
        </li>
      ))}
    </ol>
  );
}
