import { useState, type ReactNode } from "react";

import { FieldCheck, UndoArrow } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";

import { noteFragments } from "./customer-note-text";
import "@/styles/customer-note.css";

export interface CustomerNoteProps {
  author: string;
  text: string;
  title?: string;
  meta?: string;
  highlights?: readonly string[];
  action?: { label: string; appliedLabel?: string; icon?: ReactNode };
  applied?: boolean;
  defaultApplied?: boolean;
  onAppliedChange?: (applied: boolean) => void;
  className?: string;
}

/** The message is always plain text. Only the separate, reversible action
 * changes state; a phrase inside the message is never an instruction. */
export function CustomerNote({
  author, text, title, meta, highlights = [], action,
  applied, defaultApplied = false, onAppliedChange, className,
}: CustomerNoteProps) {
  const [local, setLocal] = useState(defaultApplied);
  const [touched, setTouched] = useState(false);
  const selected = applied ?? local;
  const say = words.tracking;
  const first = author.trim().split(/\s+/, 1)[0];
  const appliedLabel = action?.appliedLabel ?? action?.label;

  function change(next: boolean) {
    setTouched(true);
    if (applied === undefined) setLocal(next);
    onAppliedChange?.(next);
  }

  return (
    <section aria-label={say.noteFrom(author)} className={cn("customer-note min-w-0 rounded-2xl bg-card p-5 text-body text-ink shadow-(--shadow-surface)", className)}>
      <header className="flex items-center gap-3">
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-(--muted) text-sm leading-5 font-medium">
          {Array.from(first)[0]?.toLocaleUpperCase(words.intl)}
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3 wrap-anywhere">
          <h3 className="text-sm leading-5 font-medium">{title ?? say.noteFrom(first)}</h3>
          {meta && <p className="leading-4.5 text-ink-secondary">{meta}</p>}
        </div>
      </header>
      <p className="mt-3 text-sm wrap-anywhere whitespace-pre-line">
        {noteFragments(text, highlights).map((part) => part.marked ? <mark key={part.start}>{part.text}</mark> : part.text)}
      </p>
      {action && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {selected ? (
            <>
              <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-(--success-soft) pr-3 pl-2.5 leading-4.5 font-medium wrap-anywhere">
                <FieldCheck aria-hidden className="size-4 shrink-0 text-(--tone-success-fg)" />
                {appliedLabel}
              </span>
              <button type="button" className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 leading-4.5 font-medium text-ink-secondary hover:bg-fill-hover hover:text-ink"
                onClick={() => change(false)}>
                <UndoArrow aria-hidden className="size-4" />
                {words.confirm.undo}
              </button>
            </>
          ) : (
            <Button variant="secondary" size="sm" leadingIcon={action.icon} onClick={() => change(true)}>{action.label}</Button>
          )}
          <span role="status" className="sr-only">{touched && (selected ? say.applied(appliedLabel ?? "") : say.undone(action.label))}</span>
        </div>
      )}
    </section>
  );
}
