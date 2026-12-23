import type { ReactNode } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { confirmAction, useAction, type Action, type Entry } from "./actions";
import { position } from "./model";
import { Log, Surface } from "./parts";

export interface ComputerUseSessionProps {
  label: string;
  state: "active" | "paused" | "done";
  /** A read-only view supplied by the host. Cursor coordinates are percentages. */
  screen: ReactNode;
  cursor?: { x: number; y: number };
  reason?: string;
  entries: readonly Entry[];
  onPause: Action;
  onResume: Action;
  className?: string;
}

export function ComputerUseSession({ label, state, screen, cursor, reason, entries, onPause, onResume, className }: ComputerUseSessionProps) {
  const say = words.work.assistant.session;
  const { run, busy } = useAction();
  return (
    <Surface label={label} className={className}>
      <header className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-heading font-medium">{label}</h2>
          <p role="status" className="text-xs text-ink-secondary">{say[state]}</p>
        </div>
        {state === "active" && <Button size="sm" variant="outline" disabled={busy} onClick={() => void run(onPause)}>{say.pause}</Button>}
        {state === "paused" && <ConfirmButton act={say.resume} title={say.ask} description={reason} onConfirm={() => confirmAction(onResume)} />}
      </header>
      {state === "paused" && reason && <p className="mb-3 text-brand">{reason}</p>}
      <div className="relative isolate rounded-lg bg-surface-sunken">
        <div inert>{screen}</div>
        {cursor && <div aria-hidden className="pointer-events-none absolute inset-0">
          <span className="absolute size-5 -translate-1/2 rounded-full border-2 border-brand bg-brand/15" style={{ left: `${position(cursor.x)}%`, top: `${position(cursor.y)}%` }} />
        </div>}
      </div>
      <h3 className="mt-4 mb-2 font-medium">{say.log}</h3>
      <Log label={say.log} entries={entries} />
    </Surface>
  );
}
