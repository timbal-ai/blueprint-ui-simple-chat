import { useState } from "react";
import { Select } from "@/house/controls/select";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { trace, type RespondentStep } from "./analysis";
import { Figure, type FigureProps } from "./figure";

export type { RespondentStep } from "./analysis";

export function BranchPreview({ steps, ...props }: FigureProps & { steps: readonly RespondentStep[] }) {
  const [answers, set] = useState<Record<string, string>>({});
  const { branch: say, common } = words.work.usage;
  const { path, active, invalid } = trace(steps, answers);
  return (
    <Figure
      {...props}
      action={
        <Button className="min-h-11" variant="ghost" disabled={!active.size} onClick={() => set({})}>
          {say.restart}
        </Button>
      }
    >
      {path.map((step) => (
        <Select
          key={step.id}
          label={step.label}
          value={active.get(step.id) ?? ""}
          placeholder={say.pending}
          options={[...step.options]}
          onValueChange={(value) => {
            const next = trace(steps, { ...answers, [step.id]: value });
            set(Object.fromEntries(next.active));
          }}
        />
      ))}
      <div aria-live="polite" className="border-t border-hairline pt-3">
        {!path.length ? (
          common.none
        ) : invalid ? (
          say.invalid
        ) : (
          <>
            <p className="mb-2 font-medium">{say.preview}</p>
            <dl className="space-y-2">
              {path.map((step) => (
                <div key={step.id} className="flex flex-wrap justify-between gap-2">
                  <dt className="text-ink-secondary">{step.id}</dt>
                  <dd>{active.get(step.id) ?? say.pending}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>
    </Figure>
  );
}
