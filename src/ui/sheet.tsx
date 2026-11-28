import type { ComponentProps, ReactNode } from "react";
import { Dialog as SheetPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { X } from "@/ui/icons";

/**
 * A panel docked to an edge (timbal-platform `packages/chat/src/ui/drawer.tsx`):
 * the dialog's chrome, with the frame's corners only where it leaves the edge.
 * It travels its own extent on the sheet recipe. For a record, a longer form,
 * or detail that should not take the reader off the page.
 *
 * `SheetContent` draws the header from `title` and `description`, scrolls its
 * children and pins `footer`. On a phone a side sheet is the whole screen.
 */
function Sheet(props: ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

function SheetTrigger(props: ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

/** Wrap a button with `asChild` to make it close the sheet. */
function SheetClose(props: ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

const sheetSide = {
  right: "inset-y-0 right-0 h-full md:rounded-l-(--frame-radius)",
  left: "inset-y-0 left-0 h-full md:rounded-r-(--frame-radius)",
  bottom: "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-(--frame-radius)",
} as const;

/** The docked width from `md` up. A bottom sheet is always the full width. */
const sheetSize = { sm: "md:max-w-sm", md: "md:max-w-md", lg: "md:max-w-lg", xl: "md:max-w-3xl" } as const;

function SheetContent({
  title,
  description,
  headerActions,
  footer,
  side = "right",
  size = "md",
  bodyClassName,
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof SheetPrimitive.Content>, "title"> & {
  title: ReactNode;
  description?: ReactNode;
  /** Small controls in the header, before the close button: previous and next, a menu. */
  headerActions?: ReactNode;
  /** Pinned under the scrolling body: the sheet's actions. */
  footer?: ReactNode;
  side?: keyof typeof sheetSide;
  /** 384, 448, 512 or 768px wide (side sheets, from `md` up). */
  size?: keyof typeof sheetSize;
  /** Classes for the scrolling body, e.g. `px-0` for rows that run edge to edge. */
  bodyClassName?: string;
}) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay
        data-slot="sheet-overlay"
        className="fixed inset-0 z-50 bg-(--overlay-scrim) backdrop-blur-sm"
      />
      <SheetPrimitive.Content
        {...props}
        {...(description ? null : { "aria-describedby": undefined })}
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          "fixed z-50 flex w-full flex-col overflow-hidden bg-card outline-none md:border-5 md:border-(--frame-ring) md:shadow-(--shadow-float)",
          "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
          sheetSide[side],
          side === "bottom" ? null : sheetSize[size],
          className,
        )}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 px-6 pt-5 pb-4">
          <div className="min-w-0 flex-1 pr-2">
            <SheetPrimitive.Title className="text-sm font-medium text-ink-strong">{title}</SheetPrimitive.Title>
            {description ? (
              <SheetPrimitive.Description className="mt-1 text-sm leading-5 text-ink-tertiary">
                {description}
              </SheetPrimitive.Description>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            {headerActions}
            <SheetPrimitive.Close asChild>
              <Button variant="ghost" size="sm" iconOnly aria-label="Close">
                <X />
              </Button>
            </SheetPrimitive.Close>
          </div>
        </div>
        <div className={cn("min-h-0 flex-1 overflow-y-auto px-6 pb-6", bodyClassName)}>{children}</div>
        {footer ? (
          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-hairline px-6 py-4">{footer}</div>
        ) : null}
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}

export { Sheet, SheetClose, SheetContent, SheetTrigger };
