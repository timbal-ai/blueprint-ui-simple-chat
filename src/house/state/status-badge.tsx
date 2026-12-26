import type { ReactNode } from "react";

import { STATES, type StateId } from "@/app/states";
import { ProgressAlert, ProgressComplete, ProgressNone, ProgressPartial } from "@/house/icons";
import { badgeTone, emphasisOf, humanize, progressOf, type Emphasis, type Progress, type StateDef, type Tone } from "@/house/state/define";
import { Badge } from "@/stacks/ui/badge";

const MARK: Record<Progress, typeof ProgressComplete> = {
  none: ProgressNone,
  partial: ProgressPartial,
  complete: ProgressComplete,
  alert: ProgressAlert,
};

/**
 * The state of a record, wherever it is said (a table's row, a record's
 * header, a card, a sheet): the base's `Badge` with the small mark before the
 * word. A filled disc is done or settled, a ring is not started or waiting on
 * a person, a ring with a bar across is under way, a larger disc with a "!"
 * is late or failed. The mark never carries the meaning alone: the word is
 * beside it.
 *
 * Only what a person has to act on is filled, in the one attention yellow (a
 * state is never red): lighter while it waits, full and with a heavier word
 * once it is late or failed. The normal course of things is the grey chip
 * whose small mark alone takes the tone's colour (blue under way, green done),
 * so a column of states is calm, each is told apart, and the exception stands
 * out. A cell says one state: a second badge under it is a second column, or
 * nothing.
 * A state can say otherwise once (`emphasis` in `src/app/states.ts`), a
 * badge for itself (`emphasis`).
 *
 * Give it a state's key (`<StatusBadge state="waiting" />`, from
 * `src/app/states.ts`); a key the project has not named yet is written as
 * words in grey. A tone and a word of your own are for what is not a state.
 * Its one shape is `[data-badge="state"]` in `styles/table.css`.
 */
export function StatusBadge({
  state,
  tone,
  progress,
  emphasis,
  children,
  className,
}: {
  state?: StateId | (string & {});
  tone?: Tone;
  progress?: Progress;
  emphasis?: Emphasis;
  children?: ReactNode;
  className?: string;
}) {
  const def: StateDef | undefined = state === undefined ? undefined : (STATES[state as StateId] ?? { label: humanize(state), tone: "neutral" });
  const shown = tone ?? def?.tone ?? "neutral";
  const Mark = MARK[progressOf({ tone: shown, progress: progress ?? def?.progress })];
  const filled = emphasisOf({ tone: shown, emphasis: emphasis ?? def?.emphasis }) === "filled";
  const badge = filled ? badgeTone(shown) : badgeTone("neutral");
  return (
    <Badge
      data-badge="state"
      data-emphasis={filled ? "filled" : "quiet"}
      data-late={(filled && shown === "danger") || undefined}
      tone={badge.tone}
      style={badge.style}
      icon={filled || shown === "neutral" ? <Mark aria-hidden /> : <Mark aria-hidden data-tone={shown} className="text-tone-mark" />}
      className={className}
    >
      {children ?? def?.label}
    </Badge>
  );
}
