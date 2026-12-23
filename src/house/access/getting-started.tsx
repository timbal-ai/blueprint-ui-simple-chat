import { BlockHeader } from "@/house/layout/block-header";
import { StatusBadge } from "@/house/state/status-badge";
import { Check, BookOpen } from "@/house/icons";
import { useRef, useState } from "react";
import { save } from "@/house/confirm/save";
import { Dialog } from "@/house/controls/dialog";
import { dayMonth, num, today } from "@/house/format";
import { words } from "@/house/locale";
import { checklistProgress } from "@/house/record/checklist-model";
import { Button } from "@/stacks/ui/button";
import { Caption, People, StartLayout } from "./start-layout";
import { useAction, type Choice } from "./model";

export interface GettingStartedProps {
  title: string;
  description: string;
  members: string[];
  facts: { label: string; value: string; detail: string }[];
  steps: (Choice & { faces?: string[]; detail: string; completed?: string; minutes: number; action: string; benefits: string[] })[];
  guides: (Choice & { minutes: number; step: string; body: string })[];
  onChange: (id: string, done: boolean) => void | Promise<void>;
}
export function GettingStarted({ title, description, members, facts, steps, guides, onChange }: GettingStartedProps) {
  const { start: t, common } = words.work.access;
  const [chosen, pick] = useState<string>();
  const nextStep = useRef<HTMLDivElement>(null);
  const [read, setRead] = useState<string[]>([]);
  const [guide, open] = useState<string>();
  const { run, busy } = useAction();
  const current = guides.find((g) => g.id === guide);
  const { all } = checklistProgress(
    steps.map((x) => ({ id: x.id, title: x.label, phase: "", done: !!x.completed })),
    [],
    today(),
  );
  const step = steps.find((x) => x.id === chosen) ?? steps.find((x) => !x.completed);
  const remaining = steps.filter((x) => !x.completed);
  function advance() {
    const i = steps.findIndex((x) => x === step);
    pick([...steps.slice(i + 1), ...steps.slice(0, i)].find((x) => !x.completed)?.id);
  }
  return (
    <StartLayout
      split
      wide
      heading={
        <>
          <BlockHeader title={title} line={description} />
          <div className="flex items-center gap-2">
            <People names={members} />
            {num(members.length)} {t.members}
          </div>
        </>
      }
      side={
        <>
          <div ref={nextStep} tabIndex={-1} className="grid gap-4 rounded-2xl border border-hairline bg-card p-5 max-md:order-first">
            {step ? (
              <>
                <span className="text-xs text-ink-secondary">
                  {step.completed ? common.done : words.work.access.finish.up} · {num(steps.indexOf(step) + 1)} / {num(all.total)} ·{" "}
                  {num(step.minutes)} min
                </span>
                <div>
                  <h3 className="text-2xl font-semibold">{step.label}</h3>
                  <p className="mt-1 text-sm text-ink-secondary">{step.detail}</p>
                </div>
                <ul className="grid gap-2">
                  {step.benefits.map((x) => (
                    <li key={x}>✓ {x}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  <Button
                    disabled={busy}
                    onClick={() =>
                      void run(async () => {
                        const done = !!step.completed;
                        if (
                          await save({
                            send: async () => {
                              await onChange(step.id, !done);
                              return true;
                            },
                            undo: async () => onChange(step.id, done),
                            done: common.saved,
                          })
                        )
                          advance();
                      })
                    }
                  >
                    {step.completed ? common.undo : step.action}
                  </Button>
                  {remaining.length > 1 && (
                    <Button variant="outline" onClick={advance}>
                      {common.skip}
                    </Button>
                  )}
                </div>
              </>
            ) : (
              common.done
            )}
          </div>
          <div className="grid flex-1 content-between gap-3 rounded-2xl border border-hairline bg-card p-5">
            <div className="flex items-center justify-between text-heading font-medium">
              {t.guides}
              <span className="text-xs">
                {t.read} · {num(read.length)}/{num(guides.length)}
              </span>
            </div>
            {guides.map((g) => (
              <button
                key={g.id}
                className="flex items-center gap-3 rounded-lg text-left hover:bg-fill"
                onClick={() => {
                  open(g.id);
                  setRead([...new Set([...read, g.id])]);
                }}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-sunken">
                  {read.includes(g.id) ? <Check /> : <BookOpen />}
                </span>
                <span className="flex-1">
                  <span className="text-sm font-medium text-ink">{g.label}</span>
                  <span className="block text-xs text-ink-secondary">
                    {num(g.minutes)} min {step?.id === g.step && `· ${step.label}`}
                  </span>
                </span>
                ↗
              </button>
            ))}
          </div>
          <Dialog
            title={current?.label ?? t.guides}
            open={!!current}
            onOpenChange={(v) => {
              if (!v) open(undefined);
            }}
          >
            {current?.body}
          </Dialog>
        </>
      }
    >
      <div className="flex items-center gap-4">
        <div className="relative grid size-16 place-items-center">
          <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="3" className="text-hairline" />
            <circle
              cx="20"
              cy="20"
              r="18"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="3"
              pathLength="100"
              strokeDasharray={`${(100 * all.done) / (all.total || 1)} 100`}
            />
          </svg>
          {num(all.done)}/{num(all.total)}
        </div>
        <Caption title={t.setup} detail={words.work.access.finish.left(num(remaining.reduce((n, x) => n + x.minutes, 0)))} />
      </div>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {facts.map((f) => (
          <div key={f.label} className="rounded-xl bg-surface-sunken p-3 text-xs text-ink-secondary">
            {f.label}
            <p className="my-1 text-figure font-medium tabular-nums text-ink">{f.value}</p>
            {f.detail}
          </div>
        ))}
      </div>
      <div className="border-t border-hairline pt-3">
        {steps.map((x) => (
          <button
            key={x.id}
            aria-pressed={step === x}
            onClick={() => {
              pick(x.id);
              requestAnimationFrame(() => {
                const target = nextStep.current;
                if (target && target.getBoundingClientRect().bottom < 0) {
                  target.focus({ preventScroll: true });
                  target.scrollIntoView({ block: "center" });
                }
              });
            }}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-fill aria-pressed:bg-surface-sunken"
          >
            <span
              aria-hidden
              className={
                x.completed
                  ? "grid size-5 shrink-0 place-items-center rounded-full bg-success-fill text-success-on"
                  : "size-5 shrink-0 rounded-full border border-dashed border-ink-secondary"
              }
              style={
                !x.completed && step === x
                  ? { background: "linear-gradient(to right,currentColor 50%,transparent 50%)", borderStyle: "solid" }
                  : undefined
              }
            >
              {x.completed && <Check className="size-3" />}
            </span>
            <span className={x.completed ? "min-w-0 flex-1 text-ink-secondary" : "min-w-0 flex-1 text-sm font-medium"}>
              {x.label}
              <span className="mt-1 flex flex-wrap items-center gap-2 text-xs font-normal text-ink-secondary">
                {!!x.faces?.length && <People names={x.faces} />}
                {x.detail}
              </span>
            </span>
            <span className="text-xs text-ink-secondary">
              {step === x && !x.completed && <StatusBadge progress="partial">{words.work.access.finish.up}</StatusBadge>}{" "}
              {x.completed ? dayMonth(x.completed) : `${num(x.minutes)} min`}
            </span>
          </button>
        ))}
      </div>
    </StartLayout>
  );
}
