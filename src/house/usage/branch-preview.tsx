import { GlyphButton } from "@/house/controls/glyph-button";
import { ChevronRight } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { Route } from "@/house/icons";
import { useState } from "react";
import { RadioGroup } from "@/stacks/ui/radio-group";
import { Textarea } from "@/stacks/ui/textarea";
import { Button } from "@/stacks/ui/button";
import { words } from "@/house/locale";
import { num } from "@/house/format";
import { cn } from "@/lib/utils";
import { trace, type RespondentStep } from "./analysis";
import { Figure, type FigureProps } from "./figure";
export type { RespondentStep } from "./analysis";
export function BranchPreview({
  steps,
  initial = {},
  ...props
}: FigureProps & { steps: readonly RespondentStep[]; initial?: Record<string, string> }) {
  const [answers, set] = useState(initial);
  const [page, go] = useState(0);
  const [inspected, inspect] = useState<string>();
  const [done, finish] = useState(false);
  const { reports: t, branch: s, common } = words.work.usage;
  const { path, active, invalid } = trace(steps, answers);
  const step = steps.find((q) => q.id === inspected) ?? path[page] ?? path[0];
  const skipped = !path.includes(step);
  const excluded = steps.filter((q) => !path.includes(q) && answers[q.id]?.trim());
  const answer = (q: RespondentStep) =>
    q.options.find((o) => o.value === active.get(q.id))?.label ?? active.get(q.id) ?? s.pending;
  const update = (value: string) => set({ ...answers, [step.id]: value });
  return (
    <Figure {...props} mark={<Route />} state={<StatusBadge>{t.preview}</StatusBadge>}>
      {!step ? (
        common.none
      ) : (
        <div className="grid gap-4 @3xl:grid-cols-3">
          <div className="rounded-xl bg-surface-sunken p-4 [&>p]:mb-3">
            <p className="text-heading font-medium">{t.map}</p>
            {steps.map((q, i) => (
              <div key={q.id} className="relative">
                {i > 0 && (
                  <div
                    aria-hidden
                    className={cn(
                      "absolute left-6 top-0 bottom-1/2 border-l-2",
                      path.some((p) => steps.indexOf(p) >= i) ? "border-brand" : "border-dashed border-dash",
                    )}
                  />
                )}
                {i < steps.length - 1 && (
                  <div
                    aria-hidden
                    className={cn(
                      "absolute left-6 top-1/2 bottom-0 border-l-2",
                      path.some((p) => steps.indexOf(p) > i) ? "border-brand" : "border-dashed border-dash",
                    )}
                  />
                )}
                {i > 0 && <p className="min-h-5 py-2 pl-10 text-xs text-ink-secondary">{q.condition}</p>}
                <button
                  type="button"
                  aria-pressed={q === step && !done}
                  onClick={() => {
                    finish(false);
                    inspect(path.includes(q) ? undefined : q.id);
                    go(Math.max(0, path.indexOf(q)));
                  }}
                  className={cn(
                    "relative grid grid-cols-[auto_1fr] items-start gap-x-2 min-h-11 w-full rounded-xl p-3 text-left hover:bg-fill-hover focus-visible:outline-brand",
                    !path.includes(q) ? "border border-dashed border-dash bg-surface-sunken text-ink-secondary" : "bg-card",
                    q === step && !done && "ring ring-brand",
                  )}
                >
                  <span
                    className={cn(
                      "row-span-2 grid size-6 place-items-center rounded-full text-xs font-medium",
                      path.includes(q) ? "bg-ink text-card" : "border border-dash bg-card",
                    )}
                  >
                    {num(i + 1)}
                  </span>
                  <span className="text-sm font-medium">{q.label}</span>
                  <span className="block text-xs text-ink-secondary">
                    {!path.includes(q) ? t.skipped : q.freeText && active.has(q.id) ? "✓" : answer(q)}
                  </span>
                </button>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-4 rounded-xl bg-surface-sunken p-4">
            <p className="text-xs text-ink-secondary">
              {done ? s.preview : skipped ? t.excluded : `${num(page + 1)} / ${num(path.length)}`}
            </p>
            {done ? (
              <p>{t.preview} ✓</p>
            ) : step.freeText ? (
              <Textarea key={step.id} label={step.label} value={answers[step.id] ?? ""} onValueChange={update} minRows={5} />
            ) : (
              <RadioGroup
                key={step.id}
                className="max-sm:[&_button]:min-h-11"
                label={step.label}
                value={active.get(step.id) ?? ""}
                options={[...step.options]}
                onValueChange={update}
              />
            )}
            {invalid && <p role="alert">{s.invalid}</p>}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
              {(page > 0 || done || skipped) && (
                <Button
                  className="min-h-11"
                  variant="ghost"
                  onClick={() => {
                    inspect(undefined);
                    if (done) finish(false);
                    else go(Math.max(0, page - 1));
                  }}
                >
                  {t.back}
                </Button>
              )}
              {!done && !skipped && (
                <>
                  <span className="flex-1 text-xs text-ink-secondary">{path[page + 1]?.label}</span>
                  {path[page + 1] ? (
                    <GlyphButton label={t.next} disabled={invalid || !active.has(step.id)} onClick={() => go(page + 1)}>
                      <ChevronRight />
                    </GlyphButton>
                  ) : (
                    <Button variant="outline" disabled={invalid || !active.has(step.id)} onClick={() => finish(true)}>
                      {t.complete}
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-3 rounded-xl bg-surface-sunken p-4">
            <p className="text-heading font-medium">{s.preview}</p>
            <dl aria-live="polite" className="space-y-3">
              {path.map((q, i) => (
                <div key={q.id} className="rounded-xl bg-card p-3">
                  <dt className="text-xs text-ink-secondary">
                    {num(i + 1)} · {q.label}
                  </dt>
                  <dd className="mt-1 text-sm whitespace-pre-wrap">{answer(q)}</dd>
                </div>
              ))}
            </dl>
            {excluded.map((q) => (
              <div key={q.id} className="border-t border-dashed border-dash pt-3 text-xs text-ink-secondary">
                <p>
                  {t.excluded} · {q.label}
                </p>
                <p className="mt-1 line-through">{q.options.find((o) => o.value === answers[q.id])?.label ?? answers[q.id]}</p>
              </div>
            ))}
            <Button
              variant="ghost"
              className="mt-auto min-h-11 self-start"
              onClick={() => {
                set(initial);
                inspect(undefined);
                go(0);
                finish(false);
              }}
            >
              {s.restart}
            </Button>
          </div>
        </div>
      )}
    </Figure>
  );
}
