import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { dayMonthYear, num } from "@/house/format";
import { ShieldCheck, Star, ThumbsUp } from "@/house/icons";
import { words } from "@/house/locale";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { Rating } from "@/stacks/ui/rating";
import { RollingNumber } from "@/stacks/ui/rolling-number";
import { recordFace, useRecordAction } from "./record-actions";
import { summarizeReviews, type Review } from "./record-metrics";

export type { Review };
export interface ReviewSummaryProps {
  reviews: readonly Review[];
  pageSize?: number;
  onHelpfulChange?: (id: string, voted: boolean) => void | Promise<void>;
  className?: string;
}

const t = words.parts.datagrid.reviews;

function Vote({ review: r, change }: { review: Review; change: NonNullable<ReviewSummaryProps["onHelpfulChange"]> }) {
  const vote = useRecordAction();
  return <Button variant={r.voted ? "primary" : "outline"} size="sm" leadingIcon={<ThumbsUp />} aria-pressed={!!r.voted}
    disabled={vote.busy} onClick={() => void vote.run(() => change(r.id, !r.voted), () => change(r.id, !!r.voted), r.voted ? t.removed : t.helpful)}>
    {t.helpful} {num(r.helpful)}
  </Button>;
}

export function ReviewSummary({ reviews, pageSize = 3, onHelpfulChange, className }: ReviewSummaryProps) {
  const [filter, setFilter] = useState(0);
  const [pages, setPages] = useState(1);
  const reduced = useReducedMotion();
  const { average, counts } = summarizeReviews(reviews);
  const selected = counts[filter - 1] ? filter : 0;
  const results = selected ? reviews.filter(r => r.stars === selected) : reviews;
  const visible = results.slice(0, pages * Math.max(1, pageSize));
  return <section aria-label={t.title} className={cn(recordFace, "@container max-w-2xl p-5", className)}>
    <h3 className="text-heading font-medium">{t.title}</h3>
    {!reviews.length ? <p className="mt-3 text-ink-secondary">{t.empty}</p> : <>
      <div className="flex items-center gap-4 border-b border-hairline py-4 @sm:gap-10">
        <div className="flex flex-col items-start gap-1">
          <RollingNumber value={average} format={value => num(value, 1)} delta={false} />
          <Rating readOnly value={average} size="sm" showValue={false} />
          <p className="text-xs text-ink-secondary">{t.title} · {num(reviews.length)}</p>
        </div>
        <div className="min-w-0 flex-1">
          {[5, 4, 3, 2, 1].map(stars => {
            const count = counts[stars - 1];
            return <button type="button" key={stars} disabled={!count} aria-pressed={selected === stars}
              aria-label={`${t.stars}: ${num(stars)} · ${num(count)}`} className="flex h-7 w-full items-center gap-2 rounded-lg px-1 text-xs tabular-nums enabled:hover:bg-fill aria-pressed:text-brand-ink"
              onClick={() => { setFilter(selected === stars ? 0 : stars); setPages(1); }}>
              <span className="flex items-center gap-1">{num(stars)} <Star className="size-3 fill-current" /></span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-fill">
                <motion.span className="block h-full origin-left rounded-full bg-current" initial={reduced ? false : { scaleX: 0 }}
                  animate={{ scaleX: count / reviews.length }} transition={{ duration: reduced ? 0 : 0.2, ease: EASE_SMOOTH_OUT }} />
              </span>
              <span className="min-w-5 text-right">{num(count)}</span>
            </button>;
          })}
        </div>
      </div>
      <p role="status" className="mt-4 text-xs text-ink-secondary">{t.shown} {num(visible.length)} {t.of} {num(results.length)}</p>
      <div className="divide-y divide-hairline">
        {visible.map(r => <motion.article layout={reduced ? false : "position"} transition={{ duration: 0.2, ease: EASE_SMOOTH_OUT }}
          key={r.id} className="flex gap-3 py-4">
          <Avatar name={r.author} size="sm" />
          <div className="min-w-0 space-y-2">
            <div><p className="font-medium">{r.author}</p>
              <p className="flex flex-wrap items-center gap-1 text-xs text-ink-secondary">
                {r.verified && <><ShieldCheck className="size-3.5" />{t.verified} · </>}{dayMonthYear(r.date)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-medium"><Rating readOnly size="sm" value={r.stars} showValue={false} />{r.title}</div>
            <p className="text-sm text-ink-secondary">{r.body}</p>
            {onHelpfulChange && <Vote review={r} change={onHelpfulChange} />}
          </div>
        </motion.article>)}
      </div>
      {visible.length < results.length && <Button variant="outline" className="w-full" onClick={() => setPages(p => p + 1)}>{t.more}</Button>}
    </>}
  </section>;
}
