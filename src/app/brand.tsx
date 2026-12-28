import { config } from "@/app/config";
import { cn } from "@/lib/utils";

/**
 * The product's mark at the head of the rail or the bar: its first letter on
 * the accent (`config.look`) and its name (`config.name`), set small. A product
 * with a logotype of its own draws it here instead, in `currentColor`, so it
 * takes the rail's ink.
 */
export function Brand({ large = false }: { large?: boolean }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2 font-medium", large ? "text-base" : "text-(length:--rail-row-text)")}>
      <span aria-hidden className={cn("-ml-0.5 grid shrink-0 place-items-center rounded-(--rail-avatar-radius) bg-brand-solid text-xs leading-none font-semibold text-(--on-primary)", large ? "size-6" : "size-5")}>
        {config.name.trim().charAt(0).toLocaleUpperCase()}
      </span>
      <span className="truncate">{config.name}</span>
    </span>
  );
}
