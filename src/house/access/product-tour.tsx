import { useRef, useState, type ReactNode } from "react";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { useAction, type Choice } from "./model";

export interface ProductTourProps {
  steps: readonly (Choice & { tip: string; target: ReactNode })[];
  onEnd: (reason: "skip" | "finish") => void | Promise<void>;
}

/** Leave each live target mounted. Reserve room below it so the tip never hides the control. */
export function ProductTour({ steps, onEnd }: ProductTourProps) {
  const { tour: say, common } = words.work.access;
  const [index, setIndex] = useState(0);
  const { busy, run } = useAction();
  const root = useRef<HTMLElement>(null);
  function move(next: number) {
    setIndex(next);
    requestAnimationFrame(() => {
      const target = root.current?.querySelector<HTMLElement>("[data-tour-focus]");
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "nearest" });
    });
  }
  function end(reason: "skip" | "finish") {
    void run(async () => { await onEnd(reason); move(-1); });
  }
  if (!steps.length) return null;
  return (
    <section ref={root} aria-label={say.tour} className="mx-auto grid max-w-2xl gap-5 max-sm:[&_button]:min-h-11!">
      {steps.map(({ id, target, tip, label }, at) => (
        <div key={id} className="min-w-0">
          <div className={at === index ? "rounded-(--r-card) ring ring-brand ring-offset-2 ring-offset-card" : undefined}>{target}</div>
          {at === index && (
            <aside tabIndex={-1} data-tour-focus="" aria-label={label} className="relative mt-4 grid gap-1 rounded-(--r-card) bg-card p-4 text-body text-ink shadow-(--shadow-surface) outline-none">
              <span aria-hidden className="absolute -top-1.5 left-6 size-3 rotate-45 border-t border-l border-hairline bg-card" />
              <p className="font-medium"><span className="mr-2 text-ink-secondary tabular-nums">{num(at + 1)} / {num(steps.length)}</span>{label}</p>
              <p className="text-ink-secondary">{tip}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                <Button className="mr-auto" variant="ghost" disabled={busy} onClick={() => end("skip")}>{common.skip}</Button>
                {at > 0 && <Button variant="ghost" disabled={busy} onClick={() => move(at - 1)}>{common.back}</Button>}
                <Button disabled={busy} onClick={() => at + 1 === steps.length ? end("finish") : move(at + 1)}>{at + 1 === steps.length ? say.finish : common.next}</Button>
              </div>
            </aside>
          )}
        </div>
      ))}
      {!steps[index] && <Button data-tour-focus="" variant="outline" className="justify-self-start" onClick={() => move(0)}>{say.start}</Button>}
    </section>
  );
}
