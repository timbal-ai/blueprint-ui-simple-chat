import { useState } from "react";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { minutes } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Frame } from "./frame";
import { trade, useAction, type Action, type Member, type Task } from "./model";

export type { Member, Task } from "./model";
export interface CapacityTradeoffProps {
  from: Member;
  tasks: readonly Task[];
  candidates: readonly Member[];
  /** Check eligibility again on the server, then return the inverse action. */
  onMove: (task: string, recipient: string) => Action | Promise<Action>;
}

export function CapacityTradeoff({ from, tasks, candidates, onMove }: CapacityTradeoffProps) {
  const { capacity: say, common } = words.work.access;
  const [picked, setPicked] = useState("");
  const [target, setTarget] = useState("");
  const { busy, run } = useAction();
  const others = candidates.filter(({ id }) => id !== from.id);
  const task = tasks.find(({ id }) => id === picked) ?? tasks[0];
  const to = others.find(({ id }) => id === target) ?? others[0];
  const result = trade(from, to, task);
  const hours = (value: number) => minutes(Math.round(value * 60));
  return (
    <Frame title={say.move} detail={`${from.label} · ${hours(from.hours)} / ${hours(from.capacity)}`}>
      {!task || !to ? <p>{common.empty}</p> : <>
        <Select label={say.task} value={task.id} disabled={busy} onValueChange={setPicked}
          options={tasks.map(({ id, label, hours: duration }) => ({ value: id, label: `${label} · ${hours(duration)}` }))} />
        <Select label={say.owner} value={to.id} disabled={busy} onValueChange={setTarget}
          options={others.map(({ id, label, certificates }) => ({ value: id, label, description: certificates.includes(task.certificate) ? task.certificate : say.missing }))} />
        {result && <table className="w-full text-right tabular-nums">
          <thead className="text-xs text-ink-secondary"><tr><td /><th className="font-normal">{say.before}</th><th className="font-normal">{say.after}</th></tr></thead>
          <tbody>{[from, to].map((person, index) => {
            const next = index ? result.to : result.from;
            return <tr key={person.id} className="border-b border-hairline">
              <th scope="row" className="py-3 text-left font-medium">{person.label}</th>
              <td className={person.hours > person.capacity ? "text-destructive" : undefined}>{hours(person.hours)}</td>
              <td className={next > person.capacity ? "text-destructive" : undefined}>{hours(next)} / {hours(person.capacity)}</td>
            </tr>;
          })}</tbody>
        </table>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="status">
            <p className="text-xs text-ink-secondary">{say.needs} · {task.certificate}</p>
            <p className={result?.allowed ? undefined : "text-destructive"}>{!result ? common.empty : !result.qualified ? say.missing : result.allowed ? say.available : say.over}</p>
          </div>
          <Button disabled={busy || !result?.allowed} onClick={() => void run(async () => {
            const undo = await onMove(task.id, to.id);
            toast.success(say.moved, { action: { label: common.undo, onClick: () => void run(undo) } });
          })}>{say.move}</Button>
        </div>
      </>}
    </Frame>
  );
}
