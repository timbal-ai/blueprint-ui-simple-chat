import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** A key cap, for a shortcut hint beside the action it triggers: 20px, caption type. */
function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-border bg-surface-sunken px-1.5 font-sans text-xs font-medium text-ink-secondary shadow-(--shadow-kbd)",
        className,
      )}
      {...props}
    />
  );
}

export { Kbd };
