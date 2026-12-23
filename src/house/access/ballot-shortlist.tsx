import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Frame, Line } from "./frame";
import { ballot, useAction, type Choice } from "./model";

export interface BallotShortlistProps {
  title: string;
  ideas: readonly (Choice & { detail?: string })[];
  /** One idea id per vote. */
  onSubmit: (votes: string[]) => void | Promise<void>;
}

export function BallotShortlist({ title, ideas, onSubmit }: BallotShortlistProps) {
  const { ballot: say, common } = words.work.access;
  const [votes, setVotes] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const { confirm, busy } = useAction();
  const { left, ready, active, count } = ballot(ideas, votes);
  return (
    <Frame title={title} detail={sent ? say.sent : say.max}>
      {!ideas.length && <p>{common.empty}</p>}
      {ideas.map(({ id, label, detail }) => (
        <Line key={id} label={label} detail={detail}>
          <div className="flex items-center gap-2">
            {!sent && <Button variant="outline" className="min-w-11" aria-label={`${say.remove}: ${label}`} disabled={busy || !count(id)}
              onClick={() => setVotes(active.filter((_, index) => index !== active.indexOf(id)))}>−</Button>}
            <span className="w-4 text-center font-medium tabular-nums">{num(count(id))}</span>
            {!sent && <Button variant="outline" className="min-w-11" aria-label={`${say.add}: ${label}`} disabled={busy || left <= 0 || count(id) >= 2}
              onClick={() => setVotes([...active, id])}>+</Button>}
          </div>
        </Line>
      ))}
      {!sent && ideas.length > 0 && <Line label={<span aria-live="polite">{say.left} · {num(left)}</span>}>
        <ConfirmButton act={say.submit} title={`${say.submit}?`} disabled={busy || !ready}
          description={ideas.filter(({ id }) => count(id)).map(({ id, label }) => `${label} × ${num(count(id))}`).join(" · ")}
          onConfirm={() => confirm(async () => { await onSubmit(active); setSent(true); })} />
      </Line>}
    </Frame>
  );
}
