import type { ComponentProps } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/**
 * A small panel anchored to its trigger (timbal-platform
 * `packages/chat/src/ui/floating-panel.tsx`): a 16px card with a hairline and
 * the overlay elevation. For a few controls or a short explanation that
 * belongs to one thing on the page: a filter's options, how a number is
 * computed. It grows out of its trigger on the dropdown recipe.
 */
function Popover(props: ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger(props: ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverContent({
  className,
  align = "start",
  sideOffset = 6,
  ...props
}: ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        {...props}
        data-slot="popover-content"
        className={cn(
          "z-50 w-72 max-w-[calc(100vw-1rem)] origin-(--radix-popover-content-transform-origin) rounded-(--frame-radius) border border-border bg-popover p-3 text-sm text-popover-foreground shadow-(--shadow-overlay) outline-none",
          className,
        )}
      />
    </PopoverPrimitive.Portal>
  );
}

export { Popover, PopoverContent, PopoverTrigger };
