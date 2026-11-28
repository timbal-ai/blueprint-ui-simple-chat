import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";
import { useFieldControl } from "@/ui/field-context";
import { fieldFace } from "@/ui/input";

/**
 * A multi-line field: the same paper as `Input`, but it grows. Three rows by
 * default and resizable downwards. `className` sizes the box.
 */
function Textarea({
  className,
  rows = 3,
  invalid,
  id,
  ...props
}: ComponentProps<"textarea"> & { invalid?: boolean }) {
  const control = useFieldControl({ id, "aria-describedby": props["aria-describedby"], invalid });
  return (
    <div
      data-slot="textarea-shell"
      className={cn(
        fieldFace,
        "flex w-full min-w-0 focus-within:shadow-(--shadow-field-focus) has-[[aria-invalid=true]]:shadow-(--shadow-field-invalid) has-[[aria-invalid=true]]:focus-within:shadow-(--shadow-field-invalid-focus) has-[:disabled]:opacity-70",
        className,
      )}
    >
      <textarea
        {...props}
        {...control}
        rows={rows}
        data-slot="textarea"
        className="min-w-0 flex-1 resize-y bg-transparent px-3 py-1.75 text-sm text-ink caret-ink outline-none disabled:cursor-not-allowed disabled:text-ink-secondary"
      />
    </div>
  );
}

export { Textarea };
