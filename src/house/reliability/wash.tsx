import { useId } from "react";
import { ChartWash } from "@/house/charts/chart-fill";
import { cn } from "@/lib/utils";

export function Wash({ className, vertical = false }: { className?: string; vertical?: boolean }) {
  const id = useId();
  return (
    <svg aria-hidden className={cn("absolute inset-0 size-full rounded-sm", className)}>
      <defs>
        <ChartWash id={id} from={1} to={0.56} across={!vertical} color="currentColor" />
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
