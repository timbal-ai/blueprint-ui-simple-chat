import { Skeleton } from "@/ui/skeleton";

/** What a lazily loaded route shows while its code arrives: the page frame, empty. */
export function PageFallback() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-(--sheet-pad) pt-2 pb-10" aria-busy>
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}
