import { useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { toast } from "@/house/controls/toast";
import { MoreHorizontal, X } from "@/house/icons";
import { words } from "@/house/locale";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { swipeDistance, swipeSide } from "./swipe-distance";

type Act = () => void | Promise<void>;
export type SwipeAction = { label: string; run: Act } & (
  { destructive: true; question: string } | { destructive?: false; undo: Act; done: string }
);
export interface SwipeRowProps {
  label: string;
  children: ReactNode;
  start?: SwipeAction;
  end: readonly [SwipeAction] | readonly [SwipeAction, SwipeAction];
}

/** A gesture only reveals controls. Even a full swipe cannot invoke a command. */
export function SwipeRow({ label, children, start, end }: SwipeRowProps) {
  const say = words.parts.datagrid.swipeRow;
  const [side, setSide] = useState<"start" | "end" | "all" | null>(null);
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const touch = useRef<{ x: number; y: number; at: number } | null>(null);
  const trigger = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  function reveal(next: typeof side, focus = true) {
    setSide(next);
    setOffset(0);
    if (focus) requestAnimationFrame(() => trigger.current?.querySelector("button")?.focus());
  }
  async function perform(action: SwipeAction) {
    if (busy) return;
    setBusy(true);
    try {
      await action.run();
      if (!action.destructive)
        toast(action.done, {
          action: {
            label: words.confirm.undo,
            onClick: async () => {
              try {
                await action.undo();
                toast(words.confirm.undone);
              } catch {
                toast.error(words.confirm.failed);
              }
            },
          },
        });
      reveal(null);
    } catch (error) {
      toast.error(words.confirm.failed);
      if (action.destructive) throw error;
    } finally {
      setBusy(false);
    }
  }
  const showing = side ?? (offset > 0 ? "start" : "end");
  const actions = showing === "start" && start ? [start] : showing === "all" && start ? [start, ...end] : end;
  return (
    <div
      role="group"
      aria-label={label}
      className="relative overflow-hidden rounded-xl bg-surface-sunken text-body"
      onKeyDown={(e) => {
        if (!e.currentTarget.contains(e.target as Node) || busy) return;
        if (e.key === "Escape") reveal(null);
        else if (e.key === "ArrowRight") reveal(side === "end" ? null : start ? "start" : "end");
        else if (e.key === "ArrowLeft" || e.key === "Delete") reveal(side === "start" ? null : "end");
        else return;
        e.preventDefault();
      }}
    >
      <motion.div
        className="relative z-10 flex min-h-16 touch-pan-y items-center gap-2 bg-card px-2 active:bg-surface-sunken"
        animate={{ x: offset }}
        transition={{ duration: offset || reduce ? 0 : 0.2, ease: EASE_SMOOTH_OUT }}
        onTouchStart={(e) => {
          const point = e.touches[0];
          if (!busy && e.touches.length === 1) touch.current = { x: point.clientX, y: point.clientY, at: e.timeStamp };
        }}
        onTouchMove={(e) => {
          if (!touch.current) return;
          const dx = e.touches[0].clientX - touch.current.x;
          if (Math.abs(e.touches[0].clientY - touch.current.y) > Math.abs(dx)) {
            touch.current = null;
            setOffset(0);
            return;
          }
          setOffset(swipeDistance(dx, start ? 104 : 0, end.length * 88));
        }}
        onTouchCancel={() => {
          touch.current = null;
          setOffset(0);
        }}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const next = swipeSide(e.changedTouches[0].clientX - touch.current.x, e.timeStamp - touch.current.at);
          touch.current = null;
          setOffset(0);
          if (next) reveal(next === side || (next === "start" && !start) ? null : next, false);
        }}
      >
        <div className="min-w-0 flex-1 wrap-anywhere">{children}</div>
        <div ref={trigger}>
          <IconButton
            aria-label={`${side ? say.close : say.actions} · ${label}`}
            aria-expanded={!!side}
            variant="ghost"
            className="size-11"
            disabled={busy}
            onClick={() => reveal(side ? null : "all")}
          >
            {side ? <X /> : <MoreHorizontal />}
          </IconButton>
        </div>
      </motion.div>
      {!!offset && (
        <div aria-hidden className="absolute inset-0 flex items-center justify-between px-3 text-xs">
          {offset > 0 ? (
            start?.label
          ) : (
            <>
              <span />
              {end.map((a) => a.label).join(" · ")}
            </>
          )}
        </div>
      )}
      {side && (
        <div className="flex flex-wrap items-center justify-end gap-2 p-2 max-sm:[&_button]:min-h-11">
          {actions.map((action) =>
            action.destructive ? (
              <ConfirmButton
                key={action.label}
                danger
                variant="destructive"
                title={action.question}
                act={action.label}
                disabled={busy}
                onConfirm={() => perform(action)}
              />
            ) : (
              <Button key={action.label} size="sm" variant="secondary" disabled={busy} onClick={() => void perform(action)}>
                {action.label}
              </Button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
