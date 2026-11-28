import { PageBody } from "@/shell/page-body";
import { Skeleton } from "@/ui/skeleton";

/** What a lazily loaded route shows while its code arrives: the page frame, empty. */
export function PageFallback() {
  return (
    <PageBody>
      <div data-pending className="flex flex-col gap-4" aria-busy>
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </PageBody>
  );
}
