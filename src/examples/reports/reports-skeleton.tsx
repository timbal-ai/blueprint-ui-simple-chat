import { Skeleton } from "@/ui/skeleton";

/** The Reports layout in outline, shown while the route's chart code loads. */
export function ReportsSkeleton() {
  return (
    <div className="flex-1 overflow-hidden" aria-busy>
      <div className="mx-auto flex w-full max-w-(--sheet-max) flex-col gap-6 px-(--sheet-pad) pt-2 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Skeleton className="h-8 w-56 rounded-lg" />
          <Skeleton className="h-8 w-44 rounded-lg" />
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-4 w-64 max-w-full" />
          </div>
          <Skeleton className="h-64 w-full rounded-xl sm:h-72" />
        </div>
        <Skeleton className="h-[21rem] w-full rounded-xl" />
      </div>
    </div>
  );
}
