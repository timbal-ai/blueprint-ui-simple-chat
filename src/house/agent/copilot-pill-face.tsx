import type { ComponentProps } from "react";

import type { StatusFace } from "@/house/agent/copilot-status";
import { MessageSquare, PanelRight, ProgressAlert, ProgressComplete, ProgressNone, ProgressPartial, X } from "@/house/icons";
import { words } from "@/house/locale";
import { StatusBadge } from "@/house/state/status-badge";
import { cn } from "@/lib/utils";
import { IconButton } from "@/stacks/ui/icon-button";
import { Tooltip } from "@/stacks/ui/tooltip";

const MARK = { none: ProgressNone, partial: ProgressPartial, complete: ProgressComplete, alert: ProgressAlert } as const;

/**
 * The state's mark, as the house's state badges draw it: a ring with a bar across
 * for under way, a ring for waiting on a person, a disc for done, a disc with
 * an exclamation mark for what failed. In the
 * tone's ink for the plain ground (the badge's fill would fade on the card),
 * and never alone: its words stand beside it.
 */
function StatusMark({ face, className }: { face: StatusFace; className?: string }) {
  const Mark = MARK[face.progress];
  return <Mark aria-hidden data-tone={face.tone} className={cn("size-4 shrink-0 text-tone-fg", className)} />;
}

/**
 * The capsule the pill is: 48 px on the sheet's float line, a short one at
 * rest, a wide one while something is typed in it, and in between while it
 * carries a voice call. Its height never depends on what it says.
 */
export function PillCapsule({ grown = false, call = false, className, ...props }: ComponentProps<"div"> & { grown?: boolean; call?: boolean }) {
  return (
    <div
      data-grown={grown ? "" : undefined}
      data-call={call ? "" : undefined}
      {...props}
      className={cn(
        "flex min-h-(--copilot-pill-h) max-w-[calc(100vw-2rem)] items-center rounded-(--float-radius) bg-card pl-3.5 shadow-(--shadow-pill) transition-[width] duration-(--duration-medium) ease-(--ease-smooth-out) motion-reduce:transition-none",
        call ? "relative isolate w-(--copilot-pill-call)" : grown ? "w-136" : "w-80 md:w-(--copilot-pill-rest)",
        className,
      )}
    />
  );
}

/**
 * The pill while a run is behind the closed panel: the state's mark where the
 * assistant's mark was, its line where the placeholder was, and at the right
 * the panel (or, for news, putting it away). The whole line opens the panel
 * on the conversation. Working, the line shimmers the way the thread's own
 * running line does; nothing else moves, and the capsule keeps its size
 * whatever the line says (a long one is cut). A question waiting for the
 * person is the state's badge instead, so it never reads like news.
 */
export function PillStatus({ face, name, working, onOpen, onDismiss }: { face: StatusFace; name: string; working: boolean; onOpen: () => void; onDismiss?: () => void }) {
  const open = words.agent.openLabel(name);
  const dismiss = words.agent.run.dismiss;
  return (
    <>
      <button
        type="button"
        data-slot="copilot-status"
        data-state={working ? "working" : face.tone}
        aria-label={`${face.line}. ${open}`}
        onClick={onOpen}
        className="-ml-3.5 flex h-(--copilot-pill-h) min-w-0 flex-1 items-center gap-2 rounded-l-3xl pl-3.5 text-left text-(length:--copilot-pill-text) text-ink outline-none focus-visible:shadow-(--shadow-focus)"
      >
        {face.asks ? (
          <span key={face.line} data-slot="text-swap" className="flex min-w-0">
            <StatusBadge tone={face.tone} progress={face.progress} className="min-w-0">
              <span className="truncate">{face.line}</span>
            </StatusBadge>
          </span>
        ) : (
          <>
            <span key={`${face.tone}-${face.progress}`} data-slot="icon-swap" className="flex shrink-0">
              <StatusMark face={face} />
            </span>
            <span key={face.line} data-slot="text-swap" className="min-w-0 flex-1">
              <span data-slot={working ? "shimmer" : undefined} className="block truncate">
                {face.line}
              </span>
            </span>
          </>
        )}
      </button>
      <span aria-hidden className="mx-1.5 h-5 w-px shrink-0 bg-hairline" />
      {face.dismissable && onDismiss ? (
        <Tooltip content={dismiss} placement="top">
          <IconButton variant="ghost" size="sm" className="mr-2" aria-label={dismiss} onClick={onDismiss}>
            <X />
          </IconButton>
        </Tooltip>
      ) : (
        <Tooltip content={open} shortcut={["⌘", "J"]} placement="top">
          <IconButton variant="ghost" size="sm" className="mr-2" aria-label={open} onClick={onOpen}>
            <PanelRight />
          </IconButton>
        </Tooltip>
      )}
    </>
  );
}

/**
 * The rail's copilot row, while a run is behind the closed panel: the state's
 * mark and its word in the room the key hint has, which it takes. Working,
 * the word shimmers in the rail's own inks; a question waiting for the person
 * is the state's badge, as in the pill.
 */
export function RailStatus({ face, working }: { face: StatusFace; working: boolean }) {
  if (face.asks) {
    return (
      <span key={face.short} data-slot="text-swap" className="flex shrink-0">
        <StatusBadge tone={face.tone} progress={face.progress}>
          {face.short}
        </StatusBadge>
      </span>
    );
  }
  return (
    <span data-slot="copilot-rail-status" className="mr-1 inline-flex shrink-0 items-center gap-1 font-normal text-rail-caption">
      <span key={`${face.tone}-${face.progress}`} data-slot="icon-swap" className="flex shrink-0">
        <StatusMark face={face} />
      </span>
      <span key={face.short} data-slot="text-swap">
        <span data-slot={working ? "shimmer" : undefined}>{face.short}</span>
      </span>
    </span>
  );
}

/**
 * The pill below `sm`: the assistant's mark in a round button at the bottom
 * right. A run behind the closed sheet puts its state's mark on the button's
 * shoulder, and its line in the button's name; while it works the mark
 * breathes, slowly, in place.
 */
export function PillRound({ face, name, working, onOpen }: { face: StatusFace | null; name: string; working: boolean; onOpen: () => void }) {
  const open = words.agent.openLabel(name);
  return (
    <span className="relative inline-flex">
      <IconButton variant="outline" size="lg" className="round-action size-11!" aria-label={face ? `${face.line}. ${open}` : open} onClick={onOpen}>
        <MessageSquare />
      </IconButton>
      {face ? (
        <span
          key={face.tone}
          aria-hidden
          data-slot="copilot-round-mark"
          data-working={working ? "" : undefined}
          data-tone={face.tone}
          className="pointer-events-none absolute -top-0.5 -right-0.5 size-3 rounded-full bg-tone-mark"
        />
      ) : null}
    </span>
  );
}
