import type { ComponentProps } from "react";
import { Switch as SwitchPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { useFieldControl } from "@/ui/field-context";

/**
 * An on/off switch (the platform's `TimbalSwitch` / `.tc-switch`): a 28x16
 * recessed track that turns ink when on, and a 12px thumb that glides on the
 * toggle recipe. One size. Name it with a `Field` (usually `layout="inline"`)
 * or `aria-label`.
 */
function Switch({ className, id, ...props }: ComponentProps<typeof SwitchPrimitive.Root>) {
  const control = useFieldControl({ id, "aria-describedby": props["aria-describedby"] });
  return (
    <SwitchPrimitive.Root
      {...props}
      {...control}
      data-slot="switch"
      className={cn(
        "relative inline-flex h-(--switch-h) w-(--switch-w) shrink-0 cursor-pointer items-center rounded-full bg-(--switch-track) shadow-(--switch-track-ring) outline-offset-2 outline-ink hover:bg-(--switch-track-hover) focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-55 data-[state=checked]:bg-(--switch-on) data-[state=checked]:shadow-none",
        className,
      )}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none absolute left-(--switch-pad) size-(--switch-thumb) rounded-full bg-(--switch-thumb-face) shadow-(--switch-thumb-shadow) data-[state=checked]:bg-(--switch-thumb-on)"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
