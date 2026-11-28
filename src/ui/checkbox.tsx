import type { ComponentProps, ReactNode } from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { useFieldControl } from "@/ui/field-context";
import { Check, Minus } from "@/ui/icons";

/**
 * A tick box (timbal-platform `packages/chat/src/ui/checkbox.tsx`): an 18px
 * paper box with a 4px cut that fills with ink when ticked. `checked` may be
 * `"indeterminate"` for a select-all over a partial selection.
 *
 * With `label` it renders the whole row (box, label, optional description) and
 * the row is the click target. Without it, name it with `aria-label` or put it
 * in a `Field`.
 */
function Checkbox({
  label,
  description,
  className,
  id,
  ...props
}: Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "children"> & {
  label?: ReactNode;
  description?: ReactNode;
}) {
  const control = useFieldControl({ id, "aria-describedby": props["aria-describedby"] });
  const box = (
    <CheckboxPrimitive.Root
      {...props}
      {...control}
      data-slot="checkbox"
      className={cn(
        "flex size-(--check-size) shrink-0 items-center justify-center rounded-(--check-radius) border border-(--check-border) bg-card text-primary-foreground shadow-(--check-shadow) outline-none transition-[background-color,border-color] duration-(--duration-quick) ease-(--ease-smooth-out) motion-reduce:transition-none hover:border-(--check-border-hover) focus-visible:shadow-(--shadow-focus) disabled:pointer-events-none disabled:opacity-45 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:shadow-none data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:shadow-none",
        label ? "mt-0.5" : null,
        label ? null : className,
      )}
    >
      <CheckboxPrimitive.Indicator className="group flex items-center justify-center">
        <Check className="size-3 group-data-[state=indeterminate]:hidden" strokeWidth={3} />
        <Minus className="hidden size-3 group-data-[state=indeterminate]:block" strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );

  if (!label) return box;
  return (
    <label
      data-slot="checkbox-row"
      className={cn(
        "inline-flex items-start gap-2.5",
        props.disabled ? "opacity-45" : "cursor-pointer",
        className,
      )}
    >
      {box}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-medium text-ink">{label}</span>
        {description ? <span className="text-sm text-ink-tertiary">{description}</span> : null}
      </span>
    </label>
  );
}

export { Checkbox };
