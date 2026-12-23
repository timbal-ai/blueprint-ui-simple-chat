import { config } from "@/app/config";
import { TimbalMark } from "@/house/icons";
import { cn } from "@/lib/utils";

/**
 * The product's mark at the head of the rail: the platform's mark and the
 * product's name (`config.name`), set small. A product with a logotype of its
 * own draws it here, in `currentColor`, so it takes the rail's ink.
 */
export function Brand({ large = false }: { large?: boolean }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5 font-medium", large ? "text-base" : "text-(length:--rail-row-text)")}>
      <TimbalMark className={cn("mx-px shrink-0", large ? "size-4" : "size-3.5")} />
      <span className="truncate">{config.name}</span>
    </span>
  );
}
