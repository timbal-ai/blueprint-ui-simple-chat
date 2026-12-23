import { Fragment, useState } from "react";
import { Slider } from "@/house/controls/slider";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { useAction } from "./actions";
import { Empty, Surface } from "./parts";

export interface Revision {
  id: string;
  original: string;
  reason: string;
  /** Index matches tones. A single alternative is independent of tone. */
  alternatives: readonly [string, ...string[]];
}

export interface WritingAssistantProps {
  label: string;
  paragraphs: readonly (readonly (string | Revision)[])[];
  tones: readonly [string, ...string[]];
  /** Replacement, null to dismiss, undefined to restore the pending proposal. */
  onDecide: (id: string, replacement: string | null | undefined) => void | Promise<void>;
  className?: string;
}

export function WritingAssistant({ label, paragraphs, tones, onDecide, className }: WritingAssistantProps) {
  const say = words.work.assistant.writing;
  const [index, setIndex] = useState(0);
  const tone = Math.min(index, tones.length - 1);
  const pending = paragraphs.flat().filter((part): part is Revision => typeof part !== "string");
  const { run, busy } = useAction();
  const replacement = (edit: Revision) => edit.alternatives[tone] ?? edit.alternatives[0];
  function decide(edit: Revision, value: string | null) {
    void run(() => onDecide(edit.id, value), say.changed, () => onDecide(edit.id, undefined));
  }
  return (
    <Surface label={label} className={className}>
      <div className="grid gap-5 @2xl:grid-cols-3">
        <article className="space-y-4 @2xl:col-span-2">
          <h2 className="text-heading font-medium">{label}</h2>
          {paragraphs.map((parts, i) => (
            <p key={i} className="text-sm leading-7 whitespace-pre-wrap">
              {parts.map((part) => typeof part === "string" ? part : (
                <Fragment key={part.id}><del className="text-ink-secondary">{part.original}</del>{" "}<ins className="text-brand underline-offset-4">{replacement(part)}</ins></Fragment>
              ))}
            </p>
          ))}
        </article>
        <aside className="min-w-0 space-y-3 border-hairline max-@2xl:border-t max-@2xl:pt-4 @2xl:border-l @2xl:pl-4">
          {tones.length > 1 && pending.some((edit) => edit.alternatives.length > 1) && (
            <div>
              <p className="flex justify-between gap-2">{say.tone}<span className="text-ink-secondary">{tones[tone]}</span></p>
              <Slider aria-label={say.tone} value={[tone]} max={tones.length - 1} formatValue={(value) => tones[value]} disabled={busy} onValueChange={([value]) => setIndex(value)} />
            </div>
          )}
          <h3 className="font-medium">{say.suggestions}</h3>
          {!pending.length && <Empty />}
          {pending.map((edit) => (
            <div key={edit.id} className="space-y-2 border-t border-hairline pt-3">
              <p>{edit.reason}</p>
              <p className="text-xs text-ink-secondary">{edit.original}</p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => decide(edit, replacement(edit))}>{say.accept}</Button>
                <Button size="sm" variant="ghost" disabled={busy} onClick={() => decide(edit, null)}>{say.skip}</Button>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </Surface>
  );
}
