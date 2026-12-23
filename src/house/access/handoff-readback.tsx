import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { Select } from "@/house/controls/select";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Frame, Line } from "./frame";
import { outstanding, useAction, type Choice, type Note, type Readback } from "./model";

export type { Note, Readback } from "./model";
export interface HandoffReadbackProps {
  title: string;
  notes: readonly Note[];
  owners: readonly Choice[];
  onAccept: (answers: Record<string, Readback>) => void | Promise<void>;
}

/** Key by shift revision: changed instructions need a fresh readback. */
export function HandoffReadback({ title, notes, owners, onAccept }: HandoffReadbackProps) {
  const { handoff: say, common } = words.work.access;
  const [answers, setAnswers] = useState(new Map<string, Readback>());
  const [accepted, setAccepted] = useState(false);
  const { busy, confirm } = useAction();
  const remaining = outstanding(notes, owners, answers);
  return (
    <Frame title={title}>
      {!notes.length && <p>{common.empty}</p>}
      {notes.map(({ id, label, critical, detail }) => {
        const answer = answers.get(id) ?? { read: false };
        const update = (next: Readback) => setAnswers(new Map(answers).set(id, next));
        const owner = owners.find((item) => item.id === answer.owner);
        return <div key={id} className="grid gap-2">
          <Line label={label} detail={detail}>
            <Checkbox label={say.read} aria-label={`${say.read}: ${label}`} disabled={busy || accepted} checked={answer.read}
              onCheckedChange={(read) => update({ ...answer, read, acknowledged: false })} />
          </Line>
          {critical && <>
            <Select label={say.owner} options={owners.map((item) => ({ label: item.label, value: item.id }))}
              value={owner?.id ?? ""} disabled={busy || accepted || !owners.length} onValueChange={(owner) => update({ ...answer, owner, acknowledged: false })} />
            <Checkbox label={say.acknowledge} checked={!!owner && !!answer.acknowledged} disabled={busy || accepted || !owner || !answer.read}
              onCheckedChange={(acknowledged) => update({ ...answer, acknowledged })} />
          </>}
        </div>;
      })}
      {accepted ? <p role="status">{say.accepted}</p> : notes.length > 0 && (
        <Line label={<span aria-live="polite">{say.remaining} · {num(remaining)}</span>}>
          <ConfirmButton act={say.accept} title={`${say.accept}?`} description={title} disabled={busy || remaining > 0}
            onConfirm={() => confirm(async () => {
              await onAccept(Object.fromEntries(notes.map(({ id }) => [id, answers.get(id)!])));
              setAccepted(true);
            })} />
        </Line>
      )}
    </Frame>
  );
}
