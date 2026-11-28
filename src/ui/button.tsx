import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * A button. `variant` is `default` (paper), `primary` (the one action a view is for), `danger`, `ghost` (tertiary, and every icon button) or `link`; `size` is `xs` 24, `sm` 28, `md` 32 or `lg` 36px. `iconOnly` makes a square for one glyph (give it an `aria-label`), `round` a capsule, `asChild` puts the face on a link.
 *
 * It is the platform's button (timbal-platform `src/design/button.css`,
 * `packages/chat/src/ui/button.tsx`): a face with a top-light gradient inside
 * it, a 1px edge, an inset highlight rim and a whisper of a drop. Hover changes
 * colour only: nothing lifts, nothing grows.
 *
 * Heights are 24 / 28 / 32 / 36 and every control on a row uses the same
 * step. The corner is the control cut (`rounded-lg`, 10px from `--radius`).
 * The pressed and open states are one rule in `styles/theme.css`, so a menu
 * trigger or a toggle reads the same in every variant.
 */

/** The charcoal face. Shared with the composer's round send button. */
const facePrimary =
  "border-(--btn-primary-border) [background-image:var(--btn-primary-face)] text-(--btn-primary-fg) shadow-(--shadow-btn-primary) hover:[background-image:var(--btn-primary-face-hover)]"

/** The paper face: the same gradient stops inverted, a light rim, a softer drop. */
const faceSecondary =
  "border-(--btn-secondary-border) [background-image:var(--btn-secondary-face)] shadow-(--shadow-btn-secondary) hover:border-(--btn-border-strong) hover:[background-image:var(--btn-secondary-face-hover)]"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 border font-normal whitespace-nowrap select-none outline-none transition-[background-image,background-color,border-color,box-shadow,color] duration-(--duration-quick) ease-(--ease-smooth-out) motion-reduce:transition-none focus-visible:shadow-(--shadow-focus) disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /** The standard action: paper face, ink label. */
        default: cn(faceSecondary, "text-(--btn-ink)"),
        /** The one action a view is for. Charcoal in light, paper in dark. */
        primary: facePrimary,
        /** The same solid face in the platform's blue, for a product that asks for it. */
        blue: "border-(--btn-blue-border) [background-image:var(--btn-blue-face)] text-(--btn-blue-fg) shadow-(--shadow-btn-primary) hover:[background-image:var(--btn-blue-face-hover)]",
        /** Paper face, danger label: delete, disconnect, a destructive confirm. */
        danger: cn(faceSecondary, "text-(--btn-danger) hover:text-(--btn-danger-hover)"),
        /** No face until hovered: the tertiary action, and what an icon button is by default. */
        ghost:
          "border-transparent bg-transparent text-(--btn-ink-muted) hover:bg-fill-hover hover:text-(--btn-ink-hover) active:bg-fill-selected",
        /** An inline text action: no face, no padding, underlined on hover. */
        link: "h-auto! rounded-none! border-transparent bg-transparent p-0! text-(--btn-ink-muted) underline-offset-2 hover:text-(--btn-ink) hover:underline",
      },
      size: {
        xs: "h-6 rounded-lg px-2 text-sm [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-7 rounded-lg px-3 text-sm [&_svg:not([class*='size-'])]:size-3.5",
        md: "h-8 rounded-lg px-3.5 text-sm [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 rounded-lg px-4 text-sm [&_svg:not([class*='size-'])]:size-4",
      },
      /** A square of the size's height holding one glyph (16px, 14px at `xs`). */
      iconOnly: { true: "px-0", false: "" },
      /** A capsule (or a circle, with `iconOnly`). */
      round: { true: "rounded-full", false: "" },
    },
    compoundVariants: [
      { iconOnly: true, size: "xs", className: "w-6" },
      { iconOnly: true, size: "sm", className: "w-7 [&_svg:not([class*='size-'])]:size-4" },
      { iconOnly: true, size: "md", className: "w-8 [&_svg:not([class*='size-'])]:size-4" },
      { iconOnly: true, size: "lg", className: "w-9" },
    ],
    defaultVariants: {
      variant: "default",
      size: "md",
      iconOnly: false,
      round: false,
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "md",
  iconOnly = false,
  round = false,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    // The data attributes come last: a wrapping trigger (`asChild` tooltips and
    // menus) passes its own `data-slot`, and the state rules in theme.css key
    // on `data-slot="button"`.
    <Comp
      {...props}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-icon-only={iconOnly ? "" : undefined}
      className={cn(buttonVariants({ variant, size, iconOnly, round, className }))}
    />
  )
}

export { Button, buttonVariants }
