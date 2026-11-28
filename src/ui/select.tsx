import type { ComponentProps } from "react";
import { Select as SelectPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { useFieldControl } from "@/ui/field-context";
import { Check, ChevronsUpDown } from "@/ui/icons";
import { fieldFace } from "@/ui/input";
import { menuPanel, menuRow } from "@/ui/menu-parts";

/**
 * Pick one value from a short list (the platform's `SelectMenu`): a field
 * face with the up/down chevron, and the choices in the shared menu panel, a
 * tick on the current one. The panel is as wide as the field. It stands in for
 * the browser's `<select>` everywhere.
 *
 * Keyboard is the listbox pattern: Enter, Space or an arrow opens it, arrows
 * and type-ahead move, Enter picks, Escape closes and focus returns to the field.
 */
function Select(props: ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />;
}

function SelectGroup(props: ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}

function SelectValue(props: ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

const triggerSize = { sm: "h-7 pr-7", md: "h-8 pr-8", lg: "h-9 pr-8" } as const;

function SelectTrigger({
  className,
  size = "md",
  invalid,
  id,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Trigger> & { size?: keyof typeof triggerSize; invalid?: boolean }) {
  const control = useFieldControl({ id, "aria-describedby": props["aria-describedby"], invalid });
  return (
    <SelectPrimitive.Trigger
      {...props}
      {...control}
      data-slot="select-trigger"
      className={cn(
        fieldFace,
        "relative flex w-full min-w-0 items-center pl-3 text-left text-sm text-ink outline-none focus-visible:shadow-(--shadow-field-focus) disabled:pointer-events-none disabled:opacity-70 aria-invalid:shadow-(--shadow-field-invalid) data-placeholder:text-ink-tertiary data-[state=open]:shadow-(--shadow-field-focus) [&>span]:min-w-0 [&>span]:flex-1 [&>span]:truncate",
        triggerSize[size],
        className,
      )}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronsUpDown
          className={cn(
            "pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-tertiary",
            size === "sm" ? "right-2 size-3.5" : "right-2.5 size-4",
          )}
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({
  className,
  children,
  sideOffset = 6,
  ...props
}: ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position="popper"
        sideOffset={sideOffset}
        {...props}
        data-slot="select-content"
        className={cn(
          menuPanel,
          "max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) origin-(--radix-select-content-transform-origin)",
          className,
        )}
      >
        <SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

/** A section label inside the list: caption, tertiary ink, sentence case. */
function SelectLabel({ className, ...props }: ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("px-1.5 pt-1.5 pb-0.5 text-xs font-normal text-ink-tertiary", className)}
      {...props}
    />
  );
}

function SelectItem({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item data-slot="select-item" className={cn(menuRow, "pr-8", className)} {...props}>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <span className="pointer-events-none absolute right-2 flex items-center justify-center text-ink">
        <SelectPrimitive.ItemIndicator>
          <Check className="size-3.5" />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  );
}

function SelectSeparator({ className, ...props }: ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("mx-1.5 my-1 h-px bg-menu-divider", className)}
      {...props}
    />
  );
}

export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue };
