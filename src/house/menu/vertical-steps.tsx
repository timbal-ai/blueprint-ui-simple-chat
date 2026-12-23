import { useRef, useState, type ReactNode } from "react";
import { num } from "@/house/format";
import { Tick } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { attempt, type Act } from "./moving";
import "@/styles/launch-menu.css";

export interface Step {
  id: string;
  label: string;
  hint?: string;
  summary?: string;
  content: ReactNode;
  disabled?: boolean;
  onContinue?: Act;
}

/** Keep field values in the caller so revisiting a step never loses a choice. */
export function VerticalSteps({ steps, onFinish, finishLabel }: { steps: readonly Step[]; onFinish: Act; finishLabel?: string }) {
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const headings = useRef<(HTMLButtonElement | null)[]>([]);
  const say = words.parts.moving.steps;
  function go(next: number) {
    setIndex(next);
    requestAnimationFrame(() => headings.current[Math.min(next, steps.length - 1)]?.focus());
  }
  async function advance(step: Step) {
    setBusy(true);
    if ((!step.onContinue || await attempt(step.onContinue)) && (index < steps.length - 1 || await attempt(onFinish))) go(index + 1);
    setBusy(false);
  }
  return <ol aria-busy={busy} className="text-body">
    {steps.map((step, i) => <li key={step.id} className="launch-step" data-done={i < index}>
      <button type="button" ref={node => { headings.current[i] = node; }} disabled={i > index || busy}
        aria-current={i === index ? "step" : undefined} aria-expanded={i === index} className="flex w-full gap-3 text-left"
        onKeyDown={e => {
          if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
          e.preventDefault();
          headings.current[i + (e.key === "ArrowDown" ? 1 : -1)]?.focus();
        }} onClick={() => go(i)}>
        <span className="launch-marker">{i < index ? <Tick aria-label={say.done} className="size-4" /> : num(i + 1)}</span>
        <span className="pt-0.5 font-medium">{step.label}
          <span className="block text-xs font-normal text-ink-secondary">{i < index ? step.summary ?? say.done : step.hint}</span>
        </span>
      </button>
      {i === index && <div className="ms-9 space-y-3 pt-2">
        <fieldset disabled={busy} className="min-w-0">{step.content}</fieldset>
        <div className="flex gap-2">
          {i > 0 && <Button variant="ghost" size="sm" disabled={busy} onClick={() => go(i - 1)}>{say.back}</Button>}
          <Button size="sm" disabled={busy || step.disabled} onClick={() => void advance(step)}>
            {i === steps.length - 1 ? finishLabel ?? say.finish : say.next}
          </Button>
        </div>
      </div>}
    </li>)}
  </ol>;
}
