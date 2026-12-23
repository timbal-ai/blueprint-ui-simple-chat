import { useId } from "react";
import { Suggestions } from "@/house/conversation/suggestions";
import { num } from "@/house/format";
import { AgentSteps, type AgentStepsProps } from "@/house/live/agent-steps";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { useAction, type Choice } from "./actions";

export type Feedback = "good" | "bad" | null;
export interface ChatAnswerSourcesProps {
  label: string;
  research?: AgentStepsProps;
  paragraphs: readonly { text: string; citations?: readonly string[] }[];
  sources: readonly (Choice & { excerpt?: string; href?: string })[];
  feedback?: Feedback;
  onFeedback?: (rating: Feedback) => void | Promise<void>;
  suggestions?: readonly { label: string }[];
  onAsk?: (prompt: string) => void | Promise<void>;
  className?: string;
}

/** Citation numbers follow the bibliography even when a source is cited twice. */
export function ChatAnswerSources({ label, research, paragraphs, sources, feedback = null, onFeedback, suggestions, onAsk, className }: ChatAnswerSourcesProps) {
  const say = words.work.assistant.answer;
  const prefix = useId();
  const { run, busy } = useAction();
  const numbers = new Map(sources.map((source, index) => [source.id, index + 1]));
  const ready = !research || research.state === "done";
  return (
    <article aria-label={label} className={cn("@container min-w-0 text-ink wrap-anywhere", className)}>
      <div className="grid gap-5 @2xl:grid-cols-3">
        <div className="min-w-0 space-y-4 @2xl:col-span-2">
          {research && !ready && research.plan.length ? <div className="max-sm:[&_button]:size-11"><AgentSteps {...research} /></div> : <h2 className="text-heading font-medium">{label}</h2>}
          {paragraphs.map(({ text, citations }, index) => (
            <p key={index} className="text-sm leading-6 whitespace-pre-wrap">
              {text}
              {Array.from(new Set(citations)).map((id) => {
                const n = numbers.get(id);
                return n ? <a key={id} href={`#${prefix}-${n}`} aria-label={`${num(n)}. ${sources[n - 1].label}`} className="inline-flex items-center justify-center text-xs text-brand underline-offset-2 hover:underline max-sm:size-11 sm:ml-1">[{num(n)}]</a> : null;
              })}
            </p>
          ))}
          {ready && onFeedback && (
            <div className="flex gap-2">
              {(["good", "bad"] as const).map((rating) => (
                <Button key={rating} size="sm" className="max-sm:min-h-11!" variant={feedback === rating ? "primary" : "outline"} aria-pressed={feedback === rating} disabled={busy}
                  onClick={() => void run(() => onFeedback(feedback === rating ? null : rating), say.rated, () => onFeedback(feedback))}>
                  {say[rating]}
                </Button>
              ))}
            </div>
          )}
        </div>
        {sources.length > 0 && (
          <aside className="min-w-0 border-hairline max-@2xl:border-t max-@2xl:pt-4 @2xl:border-l @2xl:pl-5">
            <h3 className="text-body font-medium">{say.sources}</h3>
            <ol className="space-y-3 pt-3">
              {sources.map(({ id, label: name, excerpt, href }, i) => {
                const safeLink = safeHref(href);
                return (
                  <li id={`${prefix}-${i + 1}`} tabIndex={-1} key={id} className="flex gap-2 rounded-lg text-body focus:outline-brand">
                    <span className="text-ink-secondary">{num(i + 1)}.</span>
                    <div>
                      {safeLink ? <a className="relative underline underline-offset-2 max-sm:after:absolute max-sm:after:-inset-y-3 max-sm:after:inset-x-0" href={safeLink} target="_blank" rel="noopener noreferrer">{name}</a> : name}
                      {excerpt && <p className="mt-1 text-xs text-ink-secondary">{excerpt}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </aside>
        )}
      </div>
      {ready && suggestions && onAsk && <Suggestions className="mt-5 max-sm:[&_button]:min-h-11" items={suggestions} onSelect={(prompt) => void run(() => onAsk(prompt))} />}
    </article>
  );
}
