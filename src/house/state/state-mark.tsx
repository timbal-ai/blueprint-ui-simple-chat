import type { ReactNode } from "react";

import { STATES, type StateId } from "@/app/states";
import { ProgressAlert, ProgressComplete, ProgressNone, ProgressPartial } from "@/house/icons";
import { humanize, progressOf, type Progress, type StateDef, type Tone } from "@/house/state/define";
import { cn } from "@/lib/utils";

const MARK: Record<Progress, typeof ProgressComplete> = {
  none: ProgressNone,
  partial: ProgressPartial,
  complete: ProgressComplete,
  alert: ProgressAlert,
};

/**
 * A record's own state on its page: the mark in its tone and the word in ink,
 * with no fill. A record is read, not scanned, so its state is said once and
 * quietly, in its title line or at the top of its side column; the filled
 * `StatusBadge` stays for lists, and on a record for the one exception a
 * section points at (a certificate that has lapsed).
 */
export function StateMark({ state, tone, progress, children, className }: { state?: StateId | (string & {}); tone?: Tone; progress?: Progress; children?: ReactNode; className?: string }) {
  const def: StateDef | undefined = state === undefined ? undefined : (STATES[state as StateId] ?? { label: humanize(state), tone: "neutral" });
  const shown = tone ?? def?.tone ?? "neutral";
  const Mark = MARK[progressOf({ tone: shown, progress: progress ?? def?.progress })];
  return (
    <span data-tone={shown} className={cn("inline-flex min-w-0 items-center gap-1.5 text-body text-ink", shown === "danger" && "font-semibold", className)}>
      <Mark aria-hidden className="size-3.5 shrink-0 text-tone-mark" />
      <span className="min-w-0 wrap-anywhere">{children ?? def?.label}</span>
    </span>
  );
}
