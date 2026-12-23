import { RecordLink } from "@/lib/record-link";
import { useBlockFilters } from "@/house/list/use-block-filters";
import { GlyphButton } from "@/house/controls/glyph-button";
import { useId, useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Discussion, type DiscussionComment, type Reaction } from "@/house/record/discussion";
import { cn } from "@/lib/utils";
import { dateTime, dayMonth, num } from "@/house/format";
import { Check, Clock, MessageSquare } from "@/house/icons";
import { words } from "@/house/locale";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { useFileAction, withUndo, type FilePiece, type Write } from "./actions";
import { Workspace } from "./workspace";

export interface Revision {
  id: string;
  date: string;
  author: string;
  paragraphs: readonly { id: string; label?: string; text: string }[];
  owner?: string;
  audience?: string;
  due?: string;
  reviewers?: readonly { name: string; approved: boolean }[];
}
export interface PinnedNote {
  id: string;
  paragraph: string;
  author: string;
  text: string;
  votes: number;
  mine: boolean;
  quote?: string;
  time?: string;
  replies?: readonly DiscussionComment[];
  reactions?: readonly Reaction[];
  resolved?: boolean;
}
export interface ReviewFilters { tab: string; version: string; selected: string }
export interface DocumentReviewProps extends FilePiece {
  /** Link each revision while keeping comparison a separate action. */
  rowHref?: (revision: Revision) => string;
  /** Leave the document title to the page. */
  page?: boolean;
  /** Keep the discussion tab, note and comparison in the address. */
  filters?: ReviewFilters;
  /** Receive the updated review view. */
  onFiltersChange?: (next: ReviewFilters) => void;
  current: Revision;
  history: readonly Revision[];
  /** Notes for the current revision only. */
  notes: readonly PinnedNote[];
  onComment: Write<{ version: string; paragraph: string; text: string }>;
  onReact: Write<{ id: string; agree: boolean }>;
  onRestore: Write<string>;
  viewer?: string;
  onApprove?: Write<string>;
  onReply?: Write<{ thread: string; id: string; text: string }>;
  onUndoReply?: Write<string>;
  onResolve?: Write<{ thread: string; resolved: boolean }>;
  onReaction?: Write<{ id: string; emoji: string }>;
}

export function DocumentReview({
  rowHref, filters, onFiltersChange,
  current,
  history,
  notes,
  onComment,
  onReact,
  onRestore,
  viewer,
  onApprove,
  onReply,
  onUndoReply,
  onResolve,
  onReaction,
  ...props
}: DocumentReviewProps) {
  const { common, review: say } = words.work.files;
  const labels = words.parts.talk.review;
  const prefix = useId();
  const [{ version, tab, selected }, update] = useBlockFilters({ version: "", tab: "open", selected: "" }, filters, onFiltersChange);
  const [drafts, setDrafts] = useState(new Map<string, string>());
  const [pin, setPin] = useState<string>();
  const { busy, run } = useFileAction();
  const old = history.find((item) => item.id === version);
  const describe = (item: Revision) => `${item.author} · ${dateTime(item.date)}`;
  const [replies, setReplies] = useState(new Map<string, string>());
  const visible = notes.filter((note) => !!note.resolved === (tab === "resolved"));
  const active = visible.find((note) => note.id === selected) ?? visible[0];
  const open = notes.filter((note) => !note.resolved).length;
  const people = current.reviewers ?? [];
  const approved = people.filter((person) => person.approved).length;
  const mine = people.some((person) => person.name === viewer && person.approved);
  const count = current.paragraphs.reduce((total, item) => total + (item.text.match(/\S+/g)?.length ?? 0), 0);
  const options = [
    { value: "open", label: `${say.open} ${num(open)}` },
    { value: "resolved", label: `${say.resolved} ${num(notes.length - open)}` },
    { value: "history", label: `${say.history} ${num(history.length)}` },
  ];
  function focusNote(note: PinnedNote) {
    update({ selected: note.id, version: "", tab: note.resolved ? "resolved" : "open" });
    requestAnimationFrame(() => document.getElementById(`${prefix}-${note.id}`)?.focus());
  }
  function passage(text: string, id: string) {
    const anchors = notes
      .filter((note) => note.paragraph === id)
      .map((note) => ({
        note,
        at: note.quote && text.includes(note.quote) ? text.indexOf(note.quote) : text.length,
      }))
      .sort((a, b) => a.at - b.at);
    let offset = 0;
    const parts = anchors.map(({ note, at }) => {
      const start = Math.max(at, offset);
      const end = Math.max(start, at + (at < text.length ? (note.quote?.length ?? 0) : 0));
      const before = text.slice(offset, start);
      offset = end;
      return (
        <span key={note.id}>
          {before}
          <button
            type="button"
            onClick={() => focusNote(note)}
            aria-label={`${say.note} ${num(notes.indexOf(note) + 1)} · ${note.quote ?? note.author}`}
            aria-pressed={note === active && tab !== "history"}
            className="rounded-md bg-fill px-1 text-left hover:underline aria-pressed:bg-brand-tint aria-pressed:text-brand-ink max-sm:min-h-11 max-sm:min-w-11"
          >
            {text.slice(start, end)}{" "}
            <span className="inline-grid size-5 place-items-center rounded-full bg-ink text-xs text-card">
              {num(notes.indexOf(note) + 1)}
            </span>
          </button>
        </span>
      );
    });
    return (
      <>
        {parts}
        {text.slice(offset)}
      </>
    );
  }
  return (
    <section
      className={cn("@container w-full min-w-0 text-body text-ink wrap-anywhere", props.className)}
      aria-label={props.label}
    >
      <div className="grid items-start gap-4 @4xl:grid-cols-3">
        <Workspace
          {...props}
          className="@4xl:col-span-2 self-stretch"
          busy={busy}
          subtitle={rowHref ? (
            <RecordLink to={rowHref(current)} className="hover:underline">{say.version} {current.id} · {describe(current)}</RecordLink>
          ) : `${say.version} ${current.id} · ${describe(current)}`}
          attention={!!onApprove && !mine}
          action={
            onApprove &&
            !old && (
              <ConfirmButton
                disabled={mine || busy}
                title={say.check}
                description={props.label}
                label={mine ? labels.approved : `${say.approve} ${current.id}`}
                act={say.approve}
                onConfirm={() => run(() => onApprove(current.id), true)}
              />
            )
          }
          meta={people.length ? (approved === people.length ? labels.approved : say.reviewing) : undefined}
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-hairline pt-4 text-xs text-ink-secondary">
            {current.owner && (
              <span className="flex items-center gap-2">
                {say.owner} <Avatar size="xs" name={current.owner} /> {current.owner}
              </span>
            )}
            {current.audience && (
              <span>
                {say.forLabel} · {current.audience}
              </span>
            )}
            <span>
              {say.length} · {num(count)}
            </span>
            <span>
              {say.open} · {num(open)} / {say.resolved} · {num(notes.length - open)}
            </span>
          </div>
          {old ? (
            <div className="grid gap-4 border-t border-hairline pt-4 @md:grid-cols-2">
              {[old, current].map((item) => (
                <div key={item.id} className="space-y-4">
                  <p className="text-xs text-ink-secondary">{item === current ? say.current : describe(item)}</p>
                  {item.paragraphs.map((row) => (
                    <p
                      key={row.id}
                      className={
                        row.text !== (item === current ? old : current).paragraphs.find((other) => other.id === row.id)?.text
                          ? "border-l-2 border-brand pl-3"
                          : undefined
                      }
                    >
                      {row.text}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-hairline">
              {current.paragraphs.map(({ id, label, text }, i) => {
                const draft = drafts.get(id) ?? "";
                return (
                  <div key={id} className="group space-y-2 py-2">
                    <div className="flex flex-wrap items-start gap-x-3">
                      <span className="w-full py-2 text-sm font-medium text-ink @md:w-24">{label ?? `¶ ${num(i + 1)}`}</span>
                      <p className="flex-1 py-1 text-sm leading-6 whitespace-pre-wrap">{passage(text, id)}</p>
                      <GlyphButton
                        className="focus-visible:opacity-100 @lg:opacity-0 @lg:group-hover:opacity-100"
                        size="sm"
                        variant="ghost"
                        label={`${say.pin} ${num(i + 1)}`}
                        aria-expanded={pin === id}
                        onClick={() => setPin(pin === id ? undefined : id)}
                      >
                        <MessageSquare className="size-4" />
                      </GlyphButton>
                    </div>
                    {pin === id && (
                      <div className="flex flex-wrap items-end gap-2">
                        <div className="min-w-40 flex-1">
                          <Input
                            label={say.note}
                            value={draft}
                            onValueChange={(value) => setDrafts(new Map(drafts).set(id, value))}
                          />
                        </div>
                        <ConfirmButton
                          title={say.send}
                          act={say.post}
                          description={draft}
                          disabled={!draft.trim()}
                          onConfirm={() =>
                            run(async () => {
                              await onComment({ version: current.id, paragraph: id, text: draft.trim() });
                              setDrafts(new Map(drafts).set(id, ""));
                              setPin(undefined);
                              update({ tab: "open" });
                            }, true)
                          }
                        />
                      </div>
                    )}
                  </div>
                );
              })}
              {!current.paragraphs.length && common.empty}
            </div>
          )}
          {!!people.length && (
            <footer className="space-y-3 border-t border-hairline pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-ink-secondary">
                    {labels.approved} · {num(approved)} / {num(people.length)}
                    {current.due && ` · ${say.due} ${dayMonth(current.due)}`}
                  </p>
                  <div className="mt-2 flex gap-1">
                    {people.map((_, i) => (
                      <span key={i} className={cn("h-1 flex-1 rounded-sm", i < approved ? "bg-ink" : "bg-fill")} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                {people.map((person) => (
                  <div key={person.name} className="flex items-center gap-1 text-xs">
                    <Avatar size="xs" name={person.name} />
                    {person.name}
                    {person.approved ? <Check className="size-3" /> : <Clock className="size-3" />}
                    <span className="text-ink-secondary">{person.approved ? labels.approved : labels.waiting}</span>
                  </div>
                ))}
              </div>
            </footer>
          )}
        </Workspace>
        <aside className="file-workspace min-w-0 space-y-3 self-stretch rounded-(--r-card) bg-card p-4 shadow-(--shadow-surface)">
          <SegmentedControl
            size="sm"
            aria-label={labels.comments}
            options={options}
            value={tab}
            onValueChange={(value) => {
              update({ tab: value, version: "" });
            }}
          />
          {tab === "history" ? (
            <div className="space-y-3">
              <p className="text-xs text-ink-secondary">{say.compare}</p>
              {history.map((item) => rowHref ? (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-sunken p-3">
                  <RecordLink className="text-sm font-medium hover:underline" to={rowHref(item)}>
                    {say.version} {item.id}
                    <span className="block text-xs font-normal text-ink-secondary">{describe(item)}</span>
                  </RecordLink>
                  <Button size="sm" variant="outline" aria-pressed={version === item.id} onClick={() => update({ version: item.id })}>{say.compare}</Button>
                </div>
              ) : (
                <button
                  type="button"
                  key={item.id}
                  className="min-h-11 w-full rounded-xl bg-surface-sunken p-3 text-left aria-pressed:inset-ring aria-pressed:inset-ring-brand"
                  aria-pressed={version === item.id}
                  onClick={() => update({ version: item.id })}
                >
                  <span className="text-sm font-medium text-ink">
                    {say.version} {item.id}
                  </span>
                  <span className="block text-xs text-ink-secondary">{describe(item)}</span>
                </button>
              ))}
              {old && (
                <ConfirmButton
                  title={say.ask}
                  act={say.restore}
                  description={describe(old)}
                  onConfirm={() =>
                    run(async () => {
                      await onRestore(old.id);
                      update({ version: "", tab: "open" });
                      setPin(undefined);
                      setDrafts(new Map());
                      setReplies(new Map());
                    }, true)
                  }
                />
              )}
              {!history.length && common.empty}
            </div>
          ) : (
            <div className="space-y-2 overflow-y-auto p-1 @4xl:max-h-124">
              {visible.map((note) => {
                const paragraph = current.paragraphs.find((row) => row.id === note.paragraph);
                const context = `${num(notes.indexOf(note) + 1)} · ${paragraph?.label ?? say.note}${note.quote ? ` · “${note.quote}”` : ""}`;
                return note === active ? (
                  <div
                    key={note.id}
                    id={`${prefix}-${note.id}`}
                    tabIndex={-1}
                    className="rounded-xl bg-surface-sunken p-3 inset-ring inset-ring-brand outline-none"
                  >
                    <Discussion
                      className="space-y-3!"
                      title={context}
                      viewer={viewer}
                      resolved={note.resolved}
                      comments={[
                        {
                          id: note.id,
                          author: note.author,
                          time: note.time ?? "",
                          text: note.text,
                          reactions: onReaction
                            ? (note.reactions ?? (note.votes ? [{ emoji: "👍", count: note.votes, mine: note.mine }] : []))
                            : [],
                        },
                        ...(note.replies ?? []),
                      ]}
                      people={people.map((person) => person.name)}
                      draft={replies.get(note.id) ?? ""}
                      onDraftChange={(value) => setReplies((prev) => new Map(prev).set(note.id, value))}
                      onResolve={onResolve && ((resolved) => onResolve({ thread: note.id, resolved }))}
                      onReact={onReaction ? (id, emoji) => onReaction({ id, emoji }) : undefined}
                      onReply={onReply && ((text, id) => onReply({ thread: note.id, text, id }))}
                      onUndoReply={onUndoReply}
                    />
                    {!onReaction && (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-pressed={note.mine}
                        onClick={() =>
                          run(async () => {
                            await onReact({ id: note.id, agree: !note.mine });
                            withUndo(common.saved, () => run(() => onReact({ id: note.id, agree: note.mine })));
                          })
                        }
                      >
                        {say.agree} · {num(note.votes)}
                      </Button>
                    )}
                  </div>
                ) : (
                  <button
                    key={note.id}
                    type="button"
                    className="w-full space-y-2 rounded-xl bg-surface-sunken p-3 text-left hover:bg-fill-hover"
                    onClick={() => focusNote(note)}
                  >
                    <span className="flex items-center gap-2 text-xs">
                      <Avatar name={note.author} size="xs" />
                      <span className="text-sm font-medium text-ink">{note.author}</span>
                      <span className="ml-auto text-ink-secondary">{note.time}</span>
                    </span>
                    <span className="block text-xs text-ink-secondary">{context}</span>
                    <span className="block">{note.text}</span>
                    <span className="block text-xs">
                      {note.reactions?.map((item) => `${item.emoji} ${num(item.count)}`).join(" · ") ?? `👍 ${num(note.votes)}`}
                    </span>
                  </button>
                );
              })}
              {!visible.length && <p className="py-4 text-center text-ink-secondary">{common.empty}</p>}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
