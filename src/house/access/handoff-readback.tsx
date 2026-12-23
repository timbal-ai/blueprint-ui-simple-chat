import { StatusBadge } from "@/house/state/status-badge";
import { useState, useRef } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { Select } from "@/house/controls/select";
import { num } from "@/house/format";
import { ClipboardCheck, User } from "@/house/icons";
import { words } from "@/house/locale";
import { Checkbox } from "@/stacks/ui/checkbox";
import { BlockHeader } from "@/house/layout/block-header";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { outstanding, useAction, type Choice, type Note, type Readback } from "./model";

export type { Note, Readback } from "./model";
export interface HandoffReadbackProps {
  title: string;
  context?: string;
  shift?: { from: string; to: string; recipient: string };
  notes: readonly Note[];
  owners: readonly Choice[];
  onAccept: (answers: Record<string, Readback>) => void | Promise<void>;
}

/** Key by shift revision: changed instructions need a fresh readback. */
export function HandoffReadback({ title, context, shift, notes, owners, onAccept }: HandoffReadbackProps) {
  const { handoff: say, common } = words.work.access;
  const [answers, setAnswers] = useState(new Map<string, Readback>());
  const [accepted, setAccepted] = useState(false);
  const { busy, confirm } = useAction();
  const text = words.work.access.team;
  const refs = useRef(new Map<string, HTMLDivElement>());
  const progress = notes.filter((note) => answers.get(note.id)?.read).length;
  const owed = notes.filter((note) => outstanding([note], owners, answers) > 0);
  const remaining = owed.length;
  const next = owed.find((note) => note.critical) ?? owed[0];
  const ownerName = (id: string) => owners.find((person) => person.id === answers.get(id)?.owner)?.label;
  const blockers = next
    ? [
        owed.some((note) => !answers.get(note.id)?.read) && say.finish,
        next.critical && !ownerName(next.id) && (owners.length ? say.assign : say.unavailable),
        next.critical && (!ownerName(next.id) || !answers.get(next.id)?.acknowledged) && say.confirm,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";
  return (
    <section className="@container min-w-0 space-y-5 rounded-(--r-card) bg-card p-4 text-body tabular-nums wrap-anywhere shadow-(--shadow-surface) sm:p-5 max-sm:[&_button]:min-h-11! max-sm:[&_label]:min-h-11">
      <BlockHeader
        mark={<ClipboardCheck />}
        title={title}
        line={context}
        state={
          <span role="status">
            <StatusBadge tone={remaining ? "warning" : "neutral"} progress={remaining ? "none" : "complete"}>
              {accepted ? say.accepted : `${say.remaining} · ${num(remaining)}`}
            </StatusBadge>
          </span>
        }
      />
      {!notes.length ? (
        <p>{common.empty}</p>
      ) : (
        <>
          <div className="grid items-start gap-4 @2xl:grid-cols-5">
            <section className="space-y-2 rounded-xl bg-surface-sunken p-3 @2xl:col-span-3">
              <h3 className="mb-3 text-heading font-medium">
                {text.notes} · {num(notes.length)}
              </h3>
              {notes.map(({ id, label, critical, detail }, index) => {
                const answer = answers.get(id) ?? { read: false };
                const update = (value: Readback) => setAnswers(new Map(answers).set(id, value));
                const pending = critical && owed.some((note) => note.id === id);
                return (
                  <div
                    key={id}
                    tabIndex={-1}
                    ref={(node) => {
                      if (node) refs.current.set(id, node);
                      else refs.current.delete(id);
                    }}
                    className={cn(
                      "space-y-2 rounded-xl border border-transparent bg-card p-3 outline-none focus-visible:shadow-(--shadow-focus)",
                      pending && "border-(--tone-warning-fg) ring-1 ring-(--tone-warning-fg)",
                    )}
                  >
                    <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                      <span className="text-xs text-ink-secondary">{num(index + 1)}</span>
                      {label}
                      {pending && <StatusBadge tone="warning">{text.critical}</StatusBadge>}
                    </p>
                    {detail && (
                      <p className={cn("text-body", !pending && "text-ink-secondary")}>{detail}</p>
                    )}
                    {critical && (
                      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-surface-sunken p-3">
                        <div className="min-w-32 flex-1">
                          <Select
                            label={say.owner}
                            options={owners.map((person) => ({ label: person.label, value: person.id }))}
                            value={ownerName(id) ? (answer.owner ?? "") : ""}
                            disabled={busy || accepted || !owners.length}
                            onValueChange={(owner) => update({ ...answer, owner, acknowledged: false })}
                          />
                        </div>
                        <div className="min-w-36 flex-1">
                          <Checkbox
                            label={say.acknowledge}
                            disabled={busy || accepted || !ownerName(id)}
                            checked={!!ownerName(id) && !!answer.acknowledged}
                            onCheckedChange={(acknowledged) => update({ ...answer, acknowledged })}
                          />
                        </div>
                      </div>
                    )}
                    <Checkbox
                      label={say.read}
                      aria-label={`${say.read}: ${label}`}
                      checked={answer.read}
                      disabled={busy || accepted}
                      onCheckedChange={(read) => update({ ...answer, read })}
                    />
                  </div>
                );
              })}
            </section>
            <aside className="space-y-4 rounded-xl bg-surface-sunken p-4 @2xl:col-span-2">
              {shift && (
                <div className="space-y-2">
                  <p className="text-xs text-ink-secondary">
                    {text.from} · {shift.from}
                  </p>
                  <p className="text-xs text-ink-secondary">
                    {text.to} · {shift.to}
                  </p>
                  <p className="flex items-center gap-2 text-sm font-medium">
                    <Avatar name={shift.recipient} size="sm" />
                    {shift.recipient}
                  </p>
                </div>
              )}
              <div className="border-t border-hairline pt-3">
                <p className="flex justify-between text-xs">
                  {say.read}
                  <span>
                    {num(progress)} / {num(notes.length)}
                  </span>
                </p>
                <div className="mt-2 flex gap-1">
                  {notes.map((note) => (
                    <span
                      key={note.id}
                      className={cn("h-1 flex-1 rounded-full bg-fill", answers.get(note.id)?.read && "bg-brand")}
                    />
                  ))}
                </div>
              </div>
              <section className="space-y-3 border-t border-hairline pt-3">
                <h3 className="text-heading font-medium">{text.record}</h3>
                {shift && (
                  <p className="flex items-center gap-2 text-body">
                    <User aria-hidden className="size-4 shrink-0 text-icon-muted" />
                    <span>
                      {text.recipient} · {shift.recipient}
                    </span>
                  </p>
                )}
                {notes
                  .filter((note) => note.critical)
                  .map((note) => (
                    <div key={note.id} className="flex gap-2 text-body">
                      <ClipboardCheck aria-hidden className="size-4 shrink-0 text-icon-muted" />
                      <div>
                        <p>{note.label}</p>
                        <p className={ownerName(note.id) ? "text-ink-secondary" : "text-(--tone-warning-fg)"}>
                          {say.owner} · {ownerName(note.id) ?? text.unassigned}
                        </p>
                      </div>
                    </div>
                  ))}
              </section>
              {next && (
                <div className="space-y-2 rounded-xl border border-hairline bg-(--warning-soft) p-3 text-body">
                  <p className="font-medium">
                    {text.pending} · {next.label}
                  </p>
                  <p>{next.detail ?? blockers} </p>
                  <Button variant="outline" size="sm" onClick={() => refs.current.get(next.id)?.focus()}>
                    {text.review} {num(notes.indexOf(next) + 1)}
                  </Button>
                </div>
              )}
            </aside>
          </div>
          {!accepted && (
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4">
              <span role="status" className="min-w-44 flex-1 text-body text-ink-secondary">
                {blockers || `${text.notes} · ${num(progress)} / ${num(notes.length)}`}
              </span>{" "}
              {answers.size > 0 && (
                <Button variant="outline" disabled={busy} onClick={() => setAnswers(new Map())}>
                  {text.reset}
                </Button>
              )}
              <ConfirmButton
                act={say.accept}
                title={`${say.accept}?`}
                description={[
                  title,
                  shift?.recipient,
                  ...notes
                    .filter((note) => note.critical)
                    .map((note) => `${note.label}: ${ownerName(note.id) ?? text.unassigned}`),
                ]
                  .filter(Boolean)
                  .join(" · ")}
                disabled={busy || remaining > 0}
                onConfirm={() =>
                  confirm(async () => {
                    await onAccept(Object.fromEntries(notes.map(({ id }) => [id, answers.get(id)!])));
                    setAccepted(true);
                  })
                }
              />
            </footer>
          )}
        </>
      )}
    </section>
  );
}
