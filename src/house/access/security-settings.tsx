import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Select } from "@/house/controls/select";
import { dateTime } from "@/house/format";
import { Check, Lock, ShieldCheck } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Frame, Line } from "./frame";
import { useAction, type Action, type Choice } from "./model";

export interface SecuritySettingsProps {
  twoStep: boolean;
  passkeys: readonly Choice[];
  sessions: readonly (Choice & { lastSeen: string; current?: boolean })[];
  history: readonly (Choice & { at: string; allowed: boolean })[];
  onTwoStep: (enabled: boolean) => void | Promise<void>;
  onAdd: Action;
  onRemove: (id: string) => void | Promise<void>;
  onSignOut: (id: string) => void | Promise<void>;
}

/** Enrollment and verification belong to the caller. End only the named session. */
export function SecuritySettings({ twoStep, passkeys, sessions, history, onTwoStep, onAdd, onRemove, onSignOut }: SecuritySettingsProps) {
  const { security: say } = words.work.access;
  const labels = words.parts.talk.security;
  const [group,setGroup] = useState("methods");
  const options = [
    { value:"methods", label:labels.methods },
    ...(sessions.length ? [{value:"sessions",label:labels.sessions}] : []),
    ...(history.length ? [{value:"history",label:labels.history}] : []),
  ];
  const selected = options.some(item => item.value === group) ? group : "methods";
  const { busy, run, confirm } = useAction();
  const remove = (act: string, label: string, action: Action) =>
    <ConfirmButton variant="outline" danger disabled={busy} act={act} title={`${act} · ${label}?`} onConfirm={() => confirm(action)} />;
  return (
    <Frame title={say.title}>
      {options.length > 1 && <div className="min-w-0">
        <div className="hidden @md:block"><SegmentedControl layout="stretch" aria-label={say.title} options={options} value={selected} onValueChange={setGroup} /></div>
        <div className="@md:hidden"><Select aria-label={say.title} options={options} value={selected} onValueChange={setGroup} /></div>
      </div>}
      {selected === "methods" && <>
      <Line label={<span className="flex items-center gap-2"><ShieldCheck className="size-4 shrink-0 text-icon-muted" />{say.two}</span>}
        detail={<span className="ml-6">{twoStep ? labels.enabled : labels.disabled}</span>}>
        {twoStep ? remove(say.disable, say.two, () => onTwoStep(false)) :
          <Button variant="outline" disabled={busy} onClick={() => void run(() => onTwoStep(true))}>{say.enable}</Button>}
      </Line>
      <Line label={<span className="flex items-center gap-2"><Lock className="size-4 shrink-0 text-icon-muted" />{say.keys}</span>}><Button variant="outline" disabled={busy} onClick={() => void run(onAdd)}>{say.add}</Button></Line>
      {passkeys.map(({ id, label }) => (
        <div key={id} className="flex flex-wrap items-center justify-between gap-2 pl-6">
          {label}{remove(say.remove, label, () => onRemove(id))}
        </div>
      ))}
      </>}
      {selected === "sessions" && <>
      <h3 className="font-medium">{say.sessions}</h3>
      {sessions.map(({ id, label, lastSeen, current }) => (
        <Line key={id} label={label} detail={dateTime(lastSeen)}>
          {current ? <span className="text-ink-secondary">{say.current}</span> : remove(say.end, label, () => onSignOut(id))}
        </Line>
      ))}
      </>}
      {selected === "history" && <>
      <h3 className="font-medium">{say.history}</h3>
      {history.map(({ id, label, at, allowed }) => (
        <Line key={id} label={label} detail={dateTime(at)}>
          {allowed ? <span className="flex items-center gap-1 text-ink-secondary"><Check className="size-4" />{say.allowed}</span> : <span className="text-destructive">{say.denied}</span>}
        </Line>
      ))}
      </>}
    </Frame>
  );
}
