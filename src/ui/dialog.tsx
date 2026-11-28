import type { ComponentProps, ReactNode } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { X } from "@/ui/icons";

/**
 * A centred modal (timbal-platform `packages/chat/src/ui/dialog.tsx`): a
 * blurred, tinted page behind a 16px panel in a 5px translucent frame. For a
 * question the reader must answer or a short form; a record or anything long
 * goes in a `Sheet`.
 *
 * `DialogContent` draws the header itself from `title` and `description`, so
 * the dialog is always named. Focus moves in on open, is trapped, and returns
 * to the trigger on close. Escape and a press outside close it.
 */
function Dialog(props: ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

/** Wrap a button with `asChild` to make it close the dialog (Cancel). */
function DialogClose(props: ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

const dialogSize = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-2xl" } as const;

function DialogContent({
  title,
  description,
  footer,
  size = "md",
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof DialogPrimitive.Content>, "title"> & {
  title: ReactNode;
  description?: ReactNode;
  /** The actions, right-aligned: the quiet one first, the one the dialog is for last. */
  footer?: ReactNode;
  /** 384, 512 or 672px wide. */
  size?: keyof typeof dialogSize;
}) {
  return (
    <DialogPrimitive.Portal>
      {/* The overlay centres the panel, so the modal recipe is free to animate its transform. */}
      <DialogPrimitive.Overlay
        data-slot="dialog-overlay"
        className="fixed inset-0 z-50 grid place-items-center bg-(--overlay-scrim) p-4 backdrop-blur-sm"
      >
        <DialogPrimitive.Content
          {...props}
          {...(description ? null : { "aria-describedby": undefined })}
          data-slot="dialog-content"
          className={cn(
            "relative flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-(--frame-radius) border-5 border-(--frame-ring) bg-card shadow-(--shadow-float) outline-none",
            dialogSize[size],
            className,
          )}
        >
          <div className="flex shrink-0 items-start justify-between gap-4 px-6 pt-5 pb-4">
            <div className="min-w-0 flex-1 pr-2">
              <DialogPrimitive.Title className="text-sm font-medium text-ink-strong">{title}</DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="mt-1 text-sm leading-5 text-ink-tertiary">
                  {description}
                </DialogPrimitive.Description>
              ) : null}
            </div>
            <DialogPrimitive.Close asChild>
              <Button variant="ghost" size="sm" iconOnly className="shrink-0" aria-label="Close">
                <X />
              </Button>
            </DialogPrimitive.Close>
          </div>
          {children ? <div className="min-h-0 flex-1 overflow-y-auto px-6 py-1">{children}</div> : null}
          {footer ? (
            <div className="flex shrink-0 items-center justify-end gap-2 px-6 pt-4 pb-5">{footer}</div>
          ) : (
            <div className="h-5 shrink-0" />
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Overlay>
    </DialogPrimitive.Portal>
  );
}

export { Dialog, DialogClose, DialogContent, DialogTrigger };
