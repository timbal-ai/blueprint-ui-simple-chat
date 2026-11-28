import { cn } from "@/lib/utils"

/**
 * A loading placeholder: a quiet block that pulses on the skeleton recipe
 * (transitions.css). Size it to the content it stands in for.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn("rounded-md bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
