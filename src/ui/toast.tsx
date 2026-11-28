import { useSyncExternalStore } from "react";
import { Toast as ToastPrimitive } from "radix-ui";

import { Check, Info, TriangleAlert, X } from "@/ui/icons";
import { dismissToast, readToasts, subscribeToasts, type ToastEntry } from "@/ui/toast-store";

/** How long a toast stays unless it says otherwise (the platform's 5.5s). */
const TOAST_DURATION_MS = 5500;

const MARK = { neutral: Info, success: Check, error: TriangleAlert } as const;

function ToastItem({ entry }: { entry: ToastEntry }) {
  const tone = entry.tone ?? "neutral";
  const Mark = MARK[tone];
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      data-tone={tone}
      type={tone === "error" ? "foreground" : "background"}
      open={entry.open}
      duration={entry.duration ?? TOAST_DURATION_MS}
      onOpenChange={(open) => {
        if (!open) dismissToast(entry.id);
      }}
      className="pointer-events-auto flex min-h-11 w-full items-center gap-2.25 rounded-full py-1.75 pr-2 pl-3.5 text-(--toast-fg) shadow-(--toast-shadow) [background:var(--toast-fill)] data-[swipe=cancel]:translate-y-0 data-[swipe=move]:translate-y-(--radix-toast-swipe-move-y)"
    >
      <span
        aria-hidden
        className="flex size-4.5 shrink-0 items-center justify-center rounded-full bg-(--toast-accent) text-(--toast-glyph)"
      >
        <Mark className="size-3" />
      </span>
      <div className="min-w-0 flex-1">
        <ToastPrimitive.Title className="text-sm leading-4.5 font-medium">{entry.title}</ToastPrimitive.Title>
        {entry.description ? (
          <ToastPrimitive.Description className="mt-px text-xs font-medium text-(--toast-fg-secondary)">
            {entry.description}
          </ToastPrimitive.Description>
        ) : null}
      </div>
      {entry.action ? (
        <ToastPrimitive.Action
          altText={entry.action.label}
          onClick={entry.action.onClick}
          className="min-h-7.5 shrink-0 rounded-full bg-(--toast-chip) px-3 text-sm font-medium shadow-(--toast-chip-shine) outline-offset-2 outline-(--toast-fg-secondary) transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:bg-(--toast-chip-hover) focus-visible:outline-2"
        >
          {entry.action.label}
        </ToastPrimitive.Action>
      ) : null}
      <ToastPrimitive.Close
        aria-label="Dismiss"
        className="flex size-6 shrink-0 items-center justify-center rounded-full text-(--toast-fg-quiet) outline-offset-2 outline-(--toast-fg-secondary) transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:bg-(--toast-chip) hover:text-(--toast-fg) focus-visible:outline-2"
      >
        <X className="size-3.5" />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}

/**
 * Where toasts appear (the platform's inverted pill, bottom centre). Mount it
 * once, in the app root; show one with `toast()` from `@/ui/toast-store`.
 * A toast is announced politely (an error at once), stays 5.5s, pauses while
 * hovered or focused, and can be swiped down or dismissed.
 */
function Toaster() {
  const entries = useSyncExternalStore(subscribeToasts, readToasts, readToasts);
  return (
    <ToastPrimitive.Provider swipeDirection="down" duration={TOAST_DURATION_MS}>
      {entries.map((entry) => (
        <ToastItem key={entry.id} entry={entry} />
      ))}
      <ToastPrimitive.Viewport
        data-slot="toast-viewport"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-100 mx-auto flex w-(--toast-width) max-w-[calc(100vw-2rem)] flex-col gap-2.5 outline-none"
      />
    </ToastPrimitive.Provider>
  );
}

export { Toaster };
