import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { words } from "@/house/locale";
import { Avatar } from "@/stacks/ui/avatar";
import { Textarea } from "@/stacks/ui/textarea";
import { Frame, Line } from "./frame";
import { useAction } from "./model";

export interface AccessDeniedProps {
  resource: string;
  reason: string;
  owner: string;
  onRequest: (note: string) => void | Promise<void>;
}

export function AccessDenied({ resource, reason, owner, onRequest }: AccessDeniedProps) {
  const say = words.work.access.denied;
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const { busy, confirm } = useAction();
  return (
    <Frame narrow title={resource} detail={reason}>
      <Line label={owner} detail={say.owner}><Avatar name={owner} size="sm" /></Line>
      {sent ? <p role="status">{say.sent}</p> : <>
        <Textarea label={say.note} value={note} onValueChange={setNote} disabled={busy} />
        <ConfirmButton act={say.send} title={`${say.send}?`} description={`${resource} · ${owner}`} disabled={busy || !note.trim()}
          onConfirm={() => confirm(async () => { await onRequest(note.trim()); setSent(true); })}>
          <p className="text-body wrap-anywhere">{note}</p>
        </ConfirmButton>
      </>}
    </Frame>
  );
}
