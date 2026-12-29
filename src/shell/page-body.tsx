import type { ReactNode } from "react";

import { PageTitle } from "@/house/layout/page-title";
import { cn } from "@/lib/utils";
import { useScreenHeaderState, useScreenTitle } from "@/shell/screen-header-state";

/**
 * Both frames take the same width, independent of which one scrolls, and
 * every page says its own: the least that holds what is read together.
 * `form` for a few fields, `reading` for one decision, a document or a short
 * list, `column` for a list of up to five columns or a task with its context,
 * `wide` for cards side by side or an analysis read downwards, which keep on
 * a large monitor the proportions of a laptop, and `full` only for what is
 * wide by nature: time, a map, a board, many columns side by side. `RecordPage` sets its own width inside a full
 * `PageBody`.
 *
 * The width also picks the header's form: `full` and `wide` have the bar form (the
 * place's name small in the bar), a capped column the title form (the title
 * large at the top of the column, `PageTitle`). A page never picks a size.
 */
export type PageWidth = "full" | "wide" | "column" | "reading" | "form";

/** The place's name stands in the bar, not at the top of the column. */
const inBar = (width: PageWidth) => width === "full" || width === "wide";

// In a capped column, @…/page must measure the room *inside* the cap.
// The shell's outer page container still measures the sheet for the bar.
const column = (width: PageWidth) => cn("mx-auto w-full max-w-(--sheet-max) px-(--sheet-pad)", width !== "full" && "@container/page");

/**
 * A centred column gets its title, hint and live value from ScreenHeader.
 * The page doesn't need a second heading.
 */
function FrameTitle() {
  const title = useScreenTitle();
  const { values } = useScreenHeaderState();
  return <PageTitle title={title} hint={values?.hint} description={values?.description} />;
}

/**
 * The page scrolls under the shell bar. In a capped column the title
 * comes first; Back and actions stay at the edges of the sheet.
 */
export function PageBody({
  width,
  className,
  children,
}: {
  width: PageWidth;
  className?: string;
  children: ReactNode;
}) {
  return (
    // No native bar: the shell's scrollbar layer draws the thumb over the page, so the column keeps its width whether the page scrolls or not.
    <div data-slot="page" data-width={width} className="relative flex min-h-0 flex-1 flex-col">
      {/* The frame starts a little above its first row (`--page-air`), so what cuts the page as it scrolls never cuts that row's edge or shadow. */}
      <div data-page-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain lg:-mt-(--page-air)">
        <div className={cn(column(width), "flex flex-col gap-6 pt-[calc(var(--page-air)+1px)] pb-(--page-end) max-lg:pt-4", className)}>
          {inBar(width) ? null : <FrameTitle />}
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * The frame of a page whose content fills the sheet and scrolls inside itself
 * (a list, a board, a map, a calendar, a conversation) instead of the page
 * scrolling. `bleed` always means full width, bar title and no padding.
 */
export function PageFill({
  width = "full",
  bleed = false,
  className,
  children,
}: ({ width?: undefined; bleed: true } | { width: PageWidth; bleed?: false }) & {
  className?: string;
  children: ReactNode;
}) {
  const titled = !bleed && !inBar(width);
  return (
    <div
      data-slot="page"
      data-width={bleed ? "full" : width}
      data-bleed={bleed || undefined}
      className={cn("flex min-h-0 w-full flex-1 flex-col", bleed ? null : [column(width), "gap-4 pt-px pb-(--page-end-fill) max-lg:pt-4"], className)}
    >
      {titled ? <FrameTitle /> : null}
      {children}
    </div>
  );
}
