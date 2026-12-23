import { Cell, Row, type CellSpan } from "@/house/layout/grid";
import { words } from "@/house/locale";
import { Skeleton, SkeletonGroup } from "@/stacks/ui/skeleton";

/** One band of a page: a full-width block, or a row of cells on the page's twelve columns (`Row`, `Cell`). */
export interface SkeletonBand {
  height: number;
  cells?: CellSpan[];
}

/** The boxes of a page whose first panel is not the full width: the same bands in the same columns as the page that replaces them. */
export interface SkeletonPage {
  /** The column's gap, as the page has it. */
  gap?: "gap-4" | "gap-6";
  bands: SkeletonBand[];
}

/** The line of figures a list or a record opens with (`MetricStrip`). */
const STRIP: SkeletonBand = { height: 54 };

/**
 * The shapes the house's own patterns take. A page with another shape passes
 * its bands; a list (a line of figures over one table) needs none: a single
 * block is already the full width.
 */
export const SKELETONS = {
  page: { bands: [{ height: 256 }] },
  record: { gap: "gap-4", bands: [STRIP, { height: 498, cells: [8, 4] }, { height: 498, cells: [6, 6] }] },
  report: { gap: "gap-6", bands: [STRIP, { height: 412, cells: [7, 5] }, { height: 465 }] },
} satisfies Record<string, SkeletonPage>;

export type SkeletonName = keyof typeof SKELETONS;

/**
 * What a page shows while its read is out, drawn as the boxes of the page
 * that replaces it, so the first panel keeps its left edge and its width when
 * the data lands and nothing reflows.
 */
export function PageSkeleton({ page = "page", label = words.layout.loading }: { page?: SkeletonName | SkeletonPage; label?: string }) {
  const { gap = "gap-4", bands }: SkeletonPage = typeof page === "string" ? SKELETONS[page] : page;
  return (
    <SkeletonGroup label={label} className={`flex flex-col ${gap}`}>
      {bands.map((band, index) =>
        band.cells ? (
          <Row key={index}>
            {band.cells.map((span, cell) => (
              <Cell key={cell} span={span}>
                {/* A cell stretches its last child, which would give it no height of its own: the row keeps the band's. */}
                <Skeleton shape="block" height={band.height} radius="var(--r-card)" style={{ minHeight: band.height }} />
              </Cell>
            ))}
          </Row>
        ) : (
          <Skeleton key={index} shape="block" height={band.height} radius="var(--r-card)" />
        ),
      )}
    </SkeletonGroup>
  );
}
