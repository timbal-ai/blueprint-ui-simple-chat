import { useState, type ReactNode } from "react";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { Textarea } from "@/stacks/ui/textarea";
import { useAction, type Choice } from "./actions";
import { Options, Surface } from "./parts";

export interface AgentDraft {
  name: string;
  instructions: string;
  knowledge: readonly string[];
  tools: readonly string[];
}

export interface AgentSetupProps {
  label: string;
  /** Key the editor by agent. The host owns the last saved value. */
  value: AgentDraft;
  knowledge: readonly Choice[];
  tools: readonly Choice[];
  testChat: (draft: AgentDraft) => ReactNode;
  onSave: (draft: AgentDraft) => void | Promise<void>;
  className?: string;
}

export function AgentSetup({ label, value, knowledge, tools, testChat, onSave, className }: AgentSetupProps) {
  const say = words.work.assistant.setup;
  const { run, busy } = useAction();
  const [draft, setDraft] = useState(value);
  const valid = draft.name.trim() && draft.instructions.trim() &&
    draft.knowledge.every((id) => knowledge.some((item) => item.id === id)) &&
    draft.tools.every((id) => tools.some((item) => item.id === id));
  return (
    <Surface label={label} className={className}>
      <div className="grid gap-6 @2xl:grid-cols-2">
        <fieldset className="min-w-0 space-y-4" disabled={busy}>
          <legend className="mb-3 text-heading font-medium">{label}</legend>
          <Input label={say.name} value={draft.name} onValueChange={(name) => setDraft({ ...draft, name })} />
          <Textarea label={say.instructions} value={draft.instructions} onValueChange={(instructions) => setDraft({ ...draft, instructions })} />
          <Options label={say.knowledge} items={knowledge} value={draft.knowledge} change={(ids) => setDraft({ ...draft, knowledge: ids })} />
          <Options label={say.tools} items={tools} value={draft.tools} change={(ids) => setDraft({ ...draft, tools: ids })} />
          <Button size="sm" variant="primary" disabled={!valid || JSON.stringify(value) === JSON.stringify(draft)}
            onClick={() => void run(() => onSave(draft), words.work.assistant.actions.saved, async () => {
              await onSave(value);
              setDraft((current) => current === draft ? value : current);
            })}>{say.save}</Button>
        </fieldset>
        <aside className="min-w-0 space-y-3 border-hairline max-@2xl:border-t max-@2xl:pt-4 @2xl:border-l @2xl:pl-5">
          <h3 className="text-heading font-medium">{say.test}</h3>
          {valid ? testChat(draft) : <p className="text-ink-secondary">{say.name} · {say.instructions}</p>}
        </aside>
      </div>
    </Surface>
  );
}
