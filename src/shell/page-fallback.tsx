import { useLocation } from "react-router-dom";

import { PageSkeleton } from "@/house/layout/page-skeleton";
import { words } from "@/house/locale";
import { activeNavItem } from "@/shell/nav-model";
import { PageBody, PageFill } from "@/shell/page-body";
import { Skeleton, SkeletonGroup } from "@/stacks/ui/skeleton";

/**
 * What a lazily loaded route shows while its code arrives: the frame and the
 * boxes of the route it is, so the first panel does not change width when the
 * page lands. A route that runs to the sheet's edges (`noPill`, a map) gets
 * the full-bleed frame; one that names its shape in the nav (`skeleton`)
 * draws it; the rest, a full-width block.
 */
export function PageFallback() {
  const { pathname } = useLocation();
  const item = activeNavItem(pathname);
  if (item?.noPill) {
    return (
      <PageFill bleed>
        <SkeletonGroup label={words.layout.loadingPage} className="flex min-h-0 flex-1 flex-col">
          <Skeleton shape="block" height={256} radius={0} className="min-h-0 flex-1" />
        </SkeletonGroup>
      </PageFill>
    );
  }
  return (
    <PageBody width={item?.width ?? "full"}>
      <PageSkeleton label={words.layout.loadingPage} page={item?.skeleton} />
    </PageBody>
  );
}
