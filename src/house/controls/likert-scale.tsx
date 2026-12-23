import { useState } from "react";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { RadioGroup } from "@/stacks/ui/radio-group";
import { toast } from "./toast";
import "@/styles/choice.css";

export interface LikertScaleProps {
  label: string;
  statements: readonly { id: string; label: string }[];
  /** Scores run from one (strong disagreement) to five. */
  onSubmit: (answers: Record<string, number>) => void | Promise<void>;
}

export function LikertScale({ label, statements, onSubmit }: LikertScaleProps) {
  const say = words.parts.choice.scale;
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const total = statements.length;
  const done = statements.filter(s => Object.hasOwn(answers, s.id)).length;
  if (!total) return null;
  async function save() {
    if (busy || done !== total) return;
    setBusy(true);
    try {
      await onSubmit(Object.fromEntries(statements.map(s => [s.id, answers[s.id]])));
      setSaved(true);
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="choice-card choice-survey" aria-label={label} data-single={total === 1 || undefined}>
      <div className="mb-3 text-heading font-medium">{label}</div>
      {total > 1 && <div className="choice-questions choice-head text-center text-xs text-ink-secondary" aria-hidden>
        <span />{say.points.map(point => <span key={point}>{point}</span>)}
      </div>}
      {statements.map(item => <div className="choice-questions border-b border-hairline py-3" key={item.id}>
        <div>{item.label}</div>
        <RadioGroup aria-label={item.label} orientation="horizontal" disabled={busy || saved}
          value={String(answers[item.id] ?? "")} onValueChange={value => setAnswers({ ...answers, [item.id]: Number(value) })}
          options={say.points.map((point, i) => ({ value: String(i + 1), label: <span className="choice-point">{point}</span> }))} />
        <div aria-hidden className="choice-ends justify-between gap-4 text-xs text-ink-secondary">
          <span>{say.points[0]}</span><span className="text-right">{say.points.at(-1)}</span>
        </div>
      </div>)}
      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <div className="mr-auto flex items-center gap-2 text-xs text-ink-secondary" role="status">
          <progress className="h-1 w-12 accent-brand" aria-label={say.progress} value={done} max={total} />
          {num(done)} / {num(total)}
        </div>
        {!saved && <Button variant="secondary" size="sm" disabled={!done || busy} onClick={() => setAnswers({})}>{say.clear}</Button>}
        <Button variant="primary" size="sm" disabled={done !== total || saved} loading={busy} onClick={() => void save()}>
          {saved ? say.saved : say.submit}
        </Button>
      </div>
    </section>
  );
}
