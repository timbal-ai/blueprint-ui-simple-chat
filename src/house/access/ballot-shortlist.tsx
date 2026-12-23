import { StatusBadge } from "@/house/state/status-badge";
import { ThumbsUp } from "@/house/icons";
import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { BlockHeader } from "@/house/layout/block-header";
import { cn } from "@/lib/utils";

import { ballot, useAction, type Choice } from "./model";

export interface BallotShortlistProps {
  title: string;
  deadline?: string;
  initialVotes?: readonly string[];
  ideas: readonly (Choice & { detail?: string })[];
  /** One idea id per vote. */
  onSubmit: (votes: string[]) => void | Promise<void>;
}

export function BallotShortlist({ title, deadline, initialVotes = [], ideas, onSubmit }: BallotShortlistProps) {
  const { ballot: say, common } = words.work.access;
  const [original] = useState(() =>
    initialVotes
      .filter(
        (id, i) =>
          ideas.some((idea) => idea.id === id) && initialVotes.slice(0, i).filter((value) => value === id).length < 2,
      )
      .slice(0, 3),
  );
  const [votes, setVotes] = useState(original);
  const [sent, setSent] = useState(false);
  const { confirm, busy } = useAction();
  const { left, ready, active, count } = ballot(ideas, votes);
  const text = words.work.access.team;
  const summary = ideas.map(({ id, label }) => `${label} × ${num(count(id))}`).join(" · ");
  const state = sent ? say.sent : ready ? text.complete : `${say.left} · ${num(left)}`;
  return (
    <section className="@container min-w-0 space-y-5 rounded-(--r-card) bg-card p-4 text-body tabular-nums wrap-anywhere shadow-(--shadow-surface) sm:p-5 max-sm:[&_button]:min-h-11! max-sm:[&_label]:min-h-11">
      <BlockHeader
        mark={<ThumbsUp />}
        title={title}
        line={[say.max, deadline].filter(Boolean).join(" · ")}
        state={
          <span role="status">
            <StatusBadge
              tone={left && ideas.length && !sent ? "warning" : "neutral"}
              progress={sent || ready ? "complete" : "partial"}
            >
              {state}
            </StatusBadge>
          </span>
        }
      />{" "}
      {!ideas.length ? (
        <p>{common.empty}</p>
      ) : (
        <>
          <div className="space-y-2 rounded-xl bg-surface-sunken p-3">
            <div className="flex items-center justify-between gap-3 pb-1">
              <div>
                <p className="text-heading font-medium">
                  {say.left} · <span className="text-figure">{num(left)}</span>{" "}
                  <span className="text-body font-normal text-ink-secondary">/ {num(3)}</span>
                </p>
                {!sent && <p className="text-xs text-ink-secondary">{text.hint}</p>}
              </div>
              <div className="flex gap-2" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <span key={i} className={cn("size-4 rounded-full border border-dash", i < left && "bg-brand")} />
                ))}
              </div>
            </div>
            {ideas.map(({ id, label, detail }) => (
              <div key={id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-card p-3">
                <div className="w-full @xl:flex-1">
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-body text-ink-secondary">{detail}</p>
                </div>
                <div className="flex items-center gap-1">
                  {[0, 1].map((i) => (
                    <button
                      type="button"
                      key={i}
                      aria-label={`${say.remove}: ${label} · ${num(i + 1)}`}
                      disabled={sent || busy || count(id) <= i}
                      className="grid size-11 place-content-center rounded-full outline-none focus-visible:shadow-(--shadow-focus) @lg:size-8"
                      onClick={() => setVotes(active.filter((_, index) => index !== active.indexOf(id)))}
                    >
                      <span
                        className={cn("size-5 rounded-full border border-dash", count(id) > i && "border-brand bg-brand")}
                      />
                    </button>
                  ))}
                  <span className="ml-1 text-xs text-ink-secondary">
                    {num(count(id))} / {num(2)}
                  </span>
                </div>
                {!sent && (
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={`${say.add}: ${label}`}
                    disabled={busy || left <= 0 || count(id) >= 2}
                    onClick={() => setVotes([...active, id])}
                  >
                    {say.add}
                  </Button>
                )}
              </div>
            ))}
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
            <div className="min-w-44 flex-1">
              <p>
                {text.votes} · {ideas.map(({ id }) => num(count(id))).join(" / ")}
              </p>
              <p className="text-body text-ink-secondary">
                {!ready && !sent ? words.work.access.decisions.allocate : summary}
              </p>
            </div>
            {!sent && (active.length !== original.length || active.some((id, i) => original[i] !== id)) && (
              <Button variant="outline" disabled={busy} onClick={() => setVotes(original)}>
                {text.reset}
              </Button>
            )}
            {!sent && (
              <ConfirmButton
                act={say.submit}
                title={`${say.submit}?`}
                disabled={busy || !ready}
                description={summary}
                onConfirm={() =>
                  confirm(async () => {
                    await onSubmit(active);
                    setSent(true);
                  })
                }
              />
            )}
          </footer>
        </>
      )}
    </section>
  );
}
