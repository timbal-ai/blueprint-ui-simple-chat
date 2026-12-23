import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Input } from "@/stacks/ui/input";
import { Textarea } from "@/stacks/ui/textarea";
import { Frame } from "./frame";
import { recipients, useAction, type Choice } from "./model";

export interface SetupWizardProps {
  topics: readonly Choice[];
  /** Create, invite and navigate only after the API accepts the setup. */
  onFinish: (setup: { name: string; topics: string[]; emails: string[] }) => void | Promise<void>;
}

export function SetupWizard({ topics, onFinish }: SetupWizardProps) {
  const { setup: say, common } = words.work.access;
  const [name, setName] = useState("");
  const [chosen, setChosen] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [step, setStep] = useState(0);
  const { busy, confirm } = useAction();
  const emails = recipients(text);
  const selected = chosen.filter((id) => topics.some((topic) => topic.id === id));
  const action = emails?.length ? say.send : say.create;
  const valid = name.trim() && (!topics.length || selected.length);
  const stages = topics.length ? [0, 1, 2] : [0, 2];
  const current = stages[Math.min(step, stages.length - 1)];
  return (
    <Frame narrow title={[say.name, say.work, say.invite][current]} detail={`${num(stages.indexOf(current) + 1)} / ${num(stages.length)}`}>
      {current === 0 && <Input aria-label={say.name} value={name} onValueChange={setName} autoComplete="organization" />}
      {current === 1 && topics.map(({ id, label }) => <Checkbox key={id} label={label} checked={selected.includes(id)}
        onCheckedChange={(checked) => setChosen(checked ? [...selected, id] : selected.filter((item) => item !== id))} />)}
      {current === 2 && <Textarea label={say.emails} value={text} onValueChange={setText} error={emails ? undefined : say.invalid} />}
      <div className="flex flex-wrap justify-end gap-2">
        {step > 0 && <Button variant="ghost" onClick={() => setStep(step - 1)}>{common.back}</Button>}
        {current !== 2 ? <Button disabled={current === 0 ? !name.trim() : !selected.length} onClick={() => setStep(step + 1)}>{common.next}</Button>
          : <ConfirmButton act={action} title={`${action}?`} description={[name.trim(), ...(emails ?? [])].join(" · ")} disabled={busy || !emails || !valid}
              onConfirm={() => confirm(() => onFinish({ name: name.trim(), topics: selected, emails: emails ?? [] }))} />}
      </div>
    </Frame>
  );
}
