import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { Panel, PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { ActivityTimeline, type ActivityEvent } from "@/house/record/activity-timeline";
import { Avatar } from "@/stacks/ui/avatar";
import { Textarea } from "@/stacks/ui/textarea";
import "@/styles/reliability-actions.css";
import { commit } from "./commit";

export interface DutySlot {
  role: string;
  detail: string;
  person: { id: string; name: string } | null;
}
export interface DutyRosterProps {
  label: string;
  slots: readonly DutySlot[];
  onCall: (personId: string) => void | Promise<void>;
  className?: string;
}

/** In escalation order. A missing person is a gap, not an omitted row. */
export function DutyRoster({ label, slots, onCall, className }: DutyRosterProps) {
  const t = words.work.reliability.cover;
  return (
    <Panel title={label} className={className} bodyClassName="reliability-actions px-4 pb-2 text-body text-ink">
      {!slots.length && <PanelEmpty>{t.gap}</PanelEmpty>}
      <ol className="divide-y divide-hairline">
        {slots.map(({ role, detail, person }) => (
          <li key={role} className="flex items-center gap-3 py-3">
            {person ? <Avatar name={person.name} size="sm" className="grayscale" /> : <span aria-hidden className="size-8 rounded-full border border-dashed border-warning" />}
            <div className="min-w-0 flex-1 wrap-anywhere">
              <p className="text-xs text-ink-secondary">{role} · {detail}</p>
              {person ? person.name : <span className="text-warning">{t.gap}</span>}
            </div>
            {person && <ConfirmButton key={person.id} variant="ghost" act={t.call} title={t.ask(person.name)} onConfirm={() => commit(() => onCall(person.id))} />}
          </li>
        ))}
      </ol>
    </Panel>
  );
}

export interface ResponseLogProps {
  label: string;
  severity: string;
  phase: string;
  commander: string;
  events: readonly ActivityEvent[];
  onPost: (text: string) => void | Promise<void>;
  className?: string;
}

/** Key by incident so drafts never follow a change of incident. */
export function ResponseLog({ label, severity, phase, commander, events, onPost, className }: ResponseLogProps) {
  const [draft, edit] = useState("");
  const t = words.work.reliability.incident;
  return (
    <Panel title={label} className={className} bodyClassName="reliability-actions gap-4 px-4 pb-4 text-body text-ink">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-danger">{severity}</span>{phase}
        <span className="flex items-center gap-2 text-ink-secondary"><Avatar name={commander} size="xs" className="grayscale" />{t.lead} · {commander}</span>
      </div>
      <Textarea aria-label={t.update} placeholder={t.update} value={draft} onValueChange={edit} minRows={2} counter={false} />
      <div className="flex justify-end">
        <ConfirmButton act={t.post} title={t.ask(label)} disabled={!draft.trim()} onConfirm={async () => {
          await commit(() => onPost(draft.trim()));
          edit("");
        }}>
          <p className="text-body wrap-anywhere whitespace-pre-wrap">{draft.trim()}</p>
        </ConfirmButton>
      </div>
      <ActivityTimeline label={label} events={[...events].sort((a,b) => Date.parse(b.at) - Date.parse(a.at))} />
    </Panel>
  );
}
