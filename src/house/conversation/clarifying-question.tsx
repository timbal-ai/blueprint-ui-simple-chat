import { useRef, useState } from "react";

import { num } from "@/house/format";
import { ArrowUp, Check, SpeechSquare } from "@/house/icons";
import { cn } from "@/lib/utils";
import { IconButton } from "@/stacks/ui/icon-button";
import { labels } from "./labels";
import "./conversation.css";

type Answer = { optionId: string } | { text: string };
interface ClarifyingQuestionProps {
  question: string;
  options: readonly { id: string; label: string; meta?: string }[];
  allowOther?: boolean;
  hint?: string;
  value?: Answer;
  onValueChange: (answer: Answer | null) => void;
  className?: string;
}

export function ClarifyingQuestion({ question, options, allowOther, value, onValueChange, hint, className }: ClarifyingQuestionProps) {
  const [selection, setSelection] = useState<Answer | null>(null);
  const [text, setText] = useState("");
  const change = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const answer = value ?? selection;
  const chosen = answer && "optionId" in answer ? options.find((item) => item.id === answer.optionId) : undefined;

  function choose(next: Answer | null) {
    if (value === undefined) setSelection(next);
    onValueChange(next);
    requestAnimationFrame(() => (next ? change : first).current?.focus({ preventScroll: true }));
  }
  return (
    <section aria-label={question} className={cn("flex max-w-140 flex-col gap-3 text-body text-ink", className)}>
      {answer ? (
        <>
          <p className="text-ink-secondary">{question}</p>
          <div className="conversation-row flex items-center gap-2.5 bg-ink-strong py-2 pr-3 pl-2 text-card">
            <span className="grid size-5 shrink-0 place-items-center"><Check aria-hidden className="size-4" /></span>
            <span className="min-w-0 flex-1 font-medium wrap-anywhere">{"text" in answer ? answer.text : chosen?.label ?? answer.optionId}</span>
            {chosen?.meta && <span className="max-w-1/2 text-xs wrap-anywhere opacity-64">{chosen.meta}</span>}
          </div>
          <div className="flex h-6 items-center justify-end">
            <button ref={change} type="button" className="rounded-sm font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background" onClick={() => choose(null)}>
              {labels.change}
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="conversation-choice text-heading leading-5.5 font-medium">{question}</p>
          <div role="group" aria-label={labels.answers} className="flex flex-col gap-1.5"
            onKeyDown={(event) => {
              if (event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing || !/^[1-9]$/.test(event.key)) return;
              const item = options[Number(event.key) - 1];
              if (item) {
                event.preventDefault();
                choose({ optionId: item.id });
              }
            }}>
            {options.map(({ id, label, meta }, index) => (
              <button ref={index === 0 ? first : undefined} key={id} type="button" onClick={() => choose({ optionId: id })}
                className="conversation-row flex items-center gap-2.5 bg-surface-sunken py-2 pr-3 pl-2 text-left outline-none hover:bg-fill-hover focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                <span className="conversation-key grid size-5 shrink-0 place-items-center rounded-md bg-card text-xs font-medium text-ink-secondary">
                  {num(index + 1)}
                </span>
                <span className="min-w-0 flex-1 font-medium wrap-anywhere">{label}</span>
                {meta && <span className="max-w-1/2 text-xs wrap-anywhere text-ink-secondary">{meta}</span>}
              </button>
            ))}
          </div>
          {allowOther && (
            <form className="conversation-row flex items-center gap-2 bg-card p-1.5 pl-3 ring-1 ring-border focus-within:ring-2 focus-within:ring-brand"
              onSubmit={(event) => {
                event.preventDefault();
                if (text.trim()) choose({ text: text.trim() });
              }}>
              <SpeechSquare aria-hidden className="size-4 shrink-0 text-ink-secondary" />
              <input aria-label={labels.ownAnswer} placeholder={labels.ownAnswer} value={text} onChange={(event) => setText(event.currentTarget.value)}
                className="h-7.5 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-tertiary"
                onKeyDown={(event) => {
                  if (event.key === "Enter" && (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229)) event.stopPropagation();
                }} />
              <IconButton aria-label={labels.send} type="submit" variant={text.trim() ? "solid" : "ghost"} disabled={!text.trim()} size="sm"
                className="conversation-send size-7.5! disabled:text-ink-tertiary! disabled:opacity-100! disabled:inset-ring disabled:inset-ring-border">
                <ArrowUp className="conversation-arrow" strokeWidth={1.125} />
              </IconButton>
            </form>
          )}
          <div className="text-xs text-ink-secondary">{hint}</div>
        </>
      )}
    </section>
  );
}
