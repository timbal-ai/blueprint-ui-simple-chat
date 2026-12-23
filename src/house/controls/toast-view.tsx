import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { ProgressNone, Tick, X } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import "@/styles/toast.css";

import { notices, type Notice } from "./toast-store";

interface ToasterProps {
  position: "bottom-center";
  layout: "compact";
  className?: string;
}

export function Toaster({ className }: ToasterProps) {
  const queue = useSyncExternalStore(notices.subscribe, notices.snapshot, notices.snapshot);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const stack = useRef<HTMLOListElement>(null);
  const engaged = queue.length > 0 && (hover || focus);
  const current = queue[0];
  const announcement = current?.description ? `${current.title}. ${current.description}` : current?.title;

  // Removing a focused Undo button leaves focus on the document. Keep
  // follow-up notices reachable until the person goes back to the page.
  useEffect(() => {
    if (!focus) return;
    if (!queue.length) {
      const frame = requestAnimationFrame(() => setFocus(false));
      return () => cancelAnimationFrame(frame);
    }
    const leave = (event: Event) => {
      if (event.target instanceof Node && !stack.current?.contains(event.target)) setFocus(false);
    };
    document.addEventListener("focusin", leave);
    document.addEventListener("pointerdown", leave);
    return () => {
      document.removeEventListener("focusin", leave);
      document.removeEventListener("pointerdown", leave);
    };
  }, [focus, queue.length]);

  useEffect(() => {
    const update = () => notices.pause(engaged || document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      notices.pause(false);
    };
  }, [engaged]);

  function close(item: Notice, runAction = false) {
    // If the focused button disappears, keep keyboard navigation inside the
    // remaining stack without stealing focus from the page on expiry.
    if (stack.current?.contains(document.activeElement)) {
      const next = stack.current.querySelector<HTMLButtonElement>("li:not(:focus-within) [data-dismiss]");
      if (next) next.focus();
      else if (!runAction || !document.activeElement?.matches(":focus-visible")) setFocus(false);
    }
    if (runAction) notices.activate(item);
    else notices.dismiss(item.key);
  }

  return (
    <section
      aria-label={words.settings.tabs.notifications}
      className={cn("notice-tray fixed bottom-6 left-1/2 z-50 -translate-x-1/2", className)}
      onPointerEnter={(event) => { if (event.pointerType !== "touch") setHover(true); }}
      onPointerLeave={() => setHover(false)}
      onPointerDown={(event) => {
        if (event.pointerType === "touch" && !(event.target as Element).closest("button")) setFocus(true);
      }}
      onFocus={() => setFocus(true)}
    >
      <div role="status" className="sr-only">{current?.tone !== "error" && announcement}</div>
      <div role="alert" className="sr-only">{current?.tone === "error" && announcement}</div>
      <ol ref={stack} className="relative flex flex-col-reverse gap-2" data-expanded={engaged || undefined}>
        {queue.slice(0, engaged ? queue.length : 3).map((item, index) => (
          <ToastItem key={item.key} item={item} tucked={!engaged && index > 0} close={close} />
        ))}
      </ol>
    </section>
  );
}

interface ToastItemProps {
  item: Notice;
  tucked: boolean;
  close: (item: Notice, runAction?: boolean) => void;
}

function ToastItem({ item, tucked, close }: ToastItemProps) {
  const reduce = useReducedMotion();
  const { title, tone, action, description, closing } = item;
  const detailed = item.layout === "detailed";
  const start = useRef<number | null>(null);
  const dismiss = () => close(item);
  return (
    <motion.li
      layout={reduce ? false : "position"}
      transition={{ type: "spring", stiffness: 520, damping: 37 }}
      data-slot="toast"
      data-state={closing ? "closed" : "open"}
      data-tucked={tucked || undefined}
      className="flex justify-center"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          dismiss();
        }
      }}
    >
      <div
        inert={tucked || closing}
        className={cn("notice-card max-w-full touch-pan-y overflow-hidden bg-card text-ink", detailed ? "w-full rounded-2xl" : "rounded-full")}
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary || (event.target as Element).closest("button")) return;
          start.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (start.current === null || !event.isPrimary) return;
          event.currentTarget.style.translate = `${event.clientX - start.current}px`;
        }}
        onLostPointerCapture={(event) => {
          event.currentTarget.style.removeProperty("translate");
          start.current = null;
        }}
        onPointerUp={(event) => {
          if (start.current !== null && Math.abs(event.clientX - start.current) > 48) dismiss();
        }}
      >
        <div className={cn("flex", detailed ? "items-start gap-3 pt-2.5 pr-2.5 pb-3.5 pl-3.5" : "h-12 items-center gap-4 pr-2 pl-4")}>
          <div className={cn("flex min-w-0", detailed ? "flex-1 items-start gap-3 pt-1" : "items-center gap-2.5")}>
            {tone !== "neutral" && (
              <span aria-hidden className={cn("notice-mark grid size-5 shrink-0 place-items-center", tone === "success" ? "text-success" : "text-danger")}>
                <ProgressNone className="absolute size-4" />
                {tone === "success" ? <Tick className="notice-tick size-4" /> : <X className="notice-cross size-2" />}
              </span>
            )}
            <div className={cn("flex min-w-0 flex-col gap-1", detailed && "flex-1 text-pretty")}>
              <p className={cn("text-sm leading-5 font-medium", !detailed && "truncate")}>{title}</p>
              {detailed && description && <p className="text-body text-ink-secondary">{description}</p>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {action && (
              <Button variant="secondary" size="xs" className="px-2.5!" onClick={() => close(item, true)}>
                {action.label}
              </Button>
            )}
            <button
              type="button"
              data-dismiss=""
              className="grid size-7 place-items-center rounded-full text-ink-secondary outline-none transition-colors hover:bg-ink/5 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              aria-label={words.chat.dismiss}
              onClick={dismiss}
            >
              <X className="notice-cross size-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.li>
  );
}
