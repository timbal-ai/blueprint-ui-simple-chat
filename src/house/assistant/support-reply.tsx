import { useState } from "react";
import { ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { GlyphButton } from "@/house/controls/glyph-button";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { toast } from "@/house/controls/toast";
import { Clock, Minus, Plus, Trash } from "@/house/icons";
import { words } from "@/house/locale";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { SplitButton } from "@/stacks/ui/split-button";
import { Textarea } from "@/stacks/ui/textarea";
import { Tooltip } from "@/stacks/ui/tooltip";
import { useAction } from "./actions";
import { draftParts, editDraft, type SupportDraft } from "./support-draft";
import type { SupportInboxProps, SupportMail } from "./support-inbox";
import "@/styles/people-work.css";

type Style = Parameters<NonNullable<SupportInboxProps["rewrite"]>>[1];
export interface ReplyState extends SupportDraft {
  tone?: Style;
  subject: string;
}

export function SupportReply({
  mail,
  reply,
  change,
  rewrite,
  onSend,
  schedule,
}: Pick<SupportInboxProps, "rewrite" | "onSend" | "schedule"> & {
  mail: SupportMail;
  reply: ReplyState;
  change: (next: ReplyState) => void;
}) {
  const w = words.work.people,
    say = words.work.assistant.support;
  const [editing, edit] = useState(false);
  const [failure, fail] = useState<Style>();
  const [delivery, ask] = useState<string>();
  const { busy, run } = useAction();
  const times = typeof schedule === "string" ? [schedule] : (schedule ?? []);
  const disabled = busy || !reply.text.trim() || !reply.subject.trim();
  const parts = draftParts(reply);
  function revise(style: Style) {
    if (!rewrite) return;
    fail(undefined);
    void run(
      async () => {
        try {
          const result = await rewrite(mail, style, reply.text);
          const next = typeof result === "string" ? { text: result } : result;
          change({ ...next, subject: reply.subject, tone: style === "short" || style === "long" ? reply.tone : style });
        } catch (error) {
          fail(style);
          throw error;
        }
      },
      w.saved,
      () => change(reply),
    );
  }
  return (
    <section className="support-sheet rounded-(--r-card) bg-card shadow-(--shadow-surface)" aria-label={w.draft}>
      <div className="flex items-center gap-2 border-b border-hairline px-4 sm:px-5 py-3">
        <span className="w-16 shrink-0 text-xs text-ink-secondary">{w.to}</span>
        <Tooltip content={mail.customer.email}>
          <span tabIndex={0} className="inline-flex items-center gap-1 rounded-full bg-fill pr-2 text-xs">
            <Avatar name={mail.customer.name} size="xs" />
            {mail.customer.name}
          </span>
        </Tooltip>
        <span className="ml-auto text-xs text-ink-secondary">{w.draft}</span>
      </div>
      <div className="flex items-center gap-2 border-b border-hairline px-4 sm:px-5 py-1">
        <span className="w-16 shrink-0 text-xs text-ink-secondary">{w.subject}</span>
        <Input
          aria-label={w.subject}
          disabled={busy}
          value={reply.subject}
          onValueChange={(subject) => change({ ...reply, subject })}
        />
      </div>
      <div className="p-4 text-sm leading-5 sm:px-5" aria-busy={busy}>
        {!editing && parts.some((part) => part.source) ? (
          <div className="relative">
            <button
              type="button"
              className="absolute inset-0 rounded-md"
              aria-label={say.reply}
              disabled={busy}
              onClick={() => edit(true)}
            />
            <p className="pointer-events-none relative whitespace-pre-wrap">
              {parts.map((part, i) =>
                part.source ? (
                  <Tooltip key={i} content={part.source}>
                    <span
                      tabIndex={0}
                      className="pointer-events-auto cursor-help underline decoration-dotted underline-offset-4 focus-visible:outline-brand"
                    >
                      {part.text}
                    </span>
                  </Tooltip>
                ) : (
                  part.text
                ),
              )}
            </p>
          </div>
        ) : (
          <Textarea
            aria-label={say.reply}
            minRows={5}
            maxRows={24}
            autoFocus={editing}
            disabled={busy}
            value={reply.text}
            onValueChange={(text) => change({ ...reply, ...editDraft(reply, text) })}
            onBlur={() => edit(false)}
          />
        )}
      </div>
      {rewrite && (
        <div className="flex flex-wrap items-center justify-between gap-1 px-4 pb-3 sm:px-5">
          <SegmentedControl
            aria-label={w.tone}
            size="sm"
            value={reply.tone ?? "plain"}
            options={(["warm", "plain", "formal"] as const).map((value) => ({
              value,
              label: w[value],
              disabled: busy,
            }))}
            onValueChange={(value) => revise(value as Style)}
          />
          <div className="ml-auto flex">
            <GlyphButton
              size="xs"
              variant="ghost"
              label={w.short}
              disabled={busy || !reply.text}
              onClick={() => revise("short")}
            >
              <Minus />
            </GlyphButton>
            <GlyphButton
              size="xs"
              variant="ghost"
              label={w.long}
              disabled={busy || !reply.text}
              onClick={() => revise("long")}
            >
              <Plus />
            </GlyphButton>
          </div>
        </div>
      )}
      {failure && (
        <div role="alert" className="px-4 pb-2 text-body sm:px-5">
          {w.rewriteFailed}{" "}
          <Button size="xs" variant="outline" onClick={() => revise(failure)}>
            {w.retry}
          </Button>
        </div>
      )}
      <footer className="flex items-center justify-between border-t border-hairline px-4 sm:px-5 py-3">
        <GlyphButton
          label={w.discard}
          size="sm"
          disabled={!reply.text || busy}
          onClick={() =>
            void run(
              () => change({ text: "", subject: reply.subject }),
              w.saved,
              () => change(reply),
            )
          }
        >
          <Trash />
        </GlyphButton>
        {times.length ? (
          <SplitButton
            menuLabel={w.later}
            size="sm"
            side="top"
            align="end"
            disabled={disabled}
            onClick={() => ask("")}
            actions={times.map((when) => ({
              id: when,
              label: `${w.later} · ${when}`,
              icon: <Clock />,
              onSelect: () => ask(when),
            }))}
          >
            {say.send}
          </SplitButton>
        ) : (
          <Button size="sm" disabled={disabled} onClick={() => ask("")}>
            {say.send}
          </Button>
        )}
      </footer>
      {delivery !== undefined && (
        <ConfirmDialog
          open
          onClose={() => ask(undefined)}
          act={delivery ? `${w.later} · ${delivery}` : say.send}
          title={say.ask(mail.customer.email)}
          description={reply.subject}
          onConfirm={async () => {
            await onSend(mail.id, reply.text.trim(), reply.subject.trim(), delivery || undefined);
            toast.success(delivery ? w.sentLater : say.sent);
          }}
        >
          <p className="whitespace-pre-wrap">{reply.text}</p>
        </ConfirmDialog>
      )}
    </section>
  );
}
