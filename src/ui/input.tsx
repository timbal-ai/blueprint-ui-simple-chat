import type { ComponentProps, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { useFieldControl } from "@/ui/field-context";

/**
 * The paper every typed field and select trigger shares (timbal-platform
 * `.timbal-input-shell`): a white wash, an inset hairline and a whisper of a
 * drop in one shadow, so a field takes no border. Hover changes nothing; focus
 * only firms the ring; a rejected value turns the hairline and nothing else.
 */
const fieldFace =
  "rounded-lg bg-card [background-image:var(--field-face)] shadow-(--shadow-field) transition-shadow duration-(--duration-quick) ease-(--ease-smooth-out) motion-reduce:transition-none";

const fieldShell = cva(
  cn(
    fieldFace,
    "flex w-full min-w-0 items-stretch focus-within:shadow-(--shadow-field-focus) has-[[aria-invalid=true]]:shadow-(--shadow-field-invalid) has-[[aria-invalid=true]]:focus-within:shadow-(--shadow-field-invalid-focus) has-[:disabled]:opacity-70",
  ),
  {
    variants: {
      /** The control ladder: 28 in dense chrome, 32 beside a button, 36 in a form that stands alone. */
      size: { sm: "h-7", md: "h-8", lg: "h-9" },
    },
    defaultVariants: { size: "md" },
  },
);

interface InputProps extends Omit<ComponentProps<"input">, "size">, VariantProps<typeof fieldShell> {
  /** A glyph inside the field, before the text. */
  leading?: ReactNode;
  /** A control or a unit inside the field, after the text. */
  trailing?: ReactNode;
  invalid?: boolean;
}

/**
 * A single-line text field. `className` sizes the field's box (its width);
 * the text inside always reads at the body size.
 */
function Input({ size = "md", leading, trailing, invalid, className, id, ...props }: InputProps) {
  const control = useFieldControl({ id, "aria-describedby": props["aria-describedby"], invalid });
  return (
    <div data-slot="input-shell" className={cn(fieldShell({ size }), className)}>
      {leading ? (
        <span className="flex shrink-0 items-center pl-2.5 text-ink-tertiary [&_svg]:size-3.5">{leading}</span>
      ) : null}
      <input
        {...props}
        {...control}
        data-slot="input"
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-ink caret-ink outline-none disabled:cursor-not-allowed disabled:text-ink-secondary",
          leading ? "pl-2" : null,
        )}
      />
      {trailing ? <span className="flex shrink-0 items-center pr-2.5 text-ink-tertiary">{trailing}</span> : null}
    </div>
  );
}

export { fieldFace, Input };
export type { InputProps };
