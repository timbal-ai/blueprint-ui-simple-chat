import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Frame, Line } from "./frame";
import { useAction, type Action, type Choice } from "./model";

export interface ConnectToolsProps {
  tools: readonly (Choice & { sync: string; state: "connected" | "expired" | "available" })[];
  /** Resolve with a way to undo the connection. */
  onConnect: (id: string) => Action | Promise<Action>;
  onFinish: Action;
}

export function ConnectTools({ tools, onConnect, onFinish }: ConnectToolsProps) {
  const { tools: say, common } = words.work.access;
  const { busy, run } = useAction();
  return (
    <Frame title={say.title}>
      {!tools.length && <p>{common.empty}</p>}
      {tools.map(({ id, label, sync, state }) => (
        <Line key={id} label={label} detail={sync}>
          {state === "connected" ? <span className="text-ink-secondary">✓ {say.connected}</span> :
            <Button variant="outline" disabled={busy} onClick={() => void run(async () => {
              const undo = await onConnect(id);
              toast.success(`${label} · ${say.connected}`, { action: { label: common.undo, onClick: () => void run(undo) } });
            })}>{state === "expired" ? say.reconnect : say.connect}</Button>}
        </Line>
      ))}
      <div className="flex justify-end">
        <Button disabled={busy} onClick={() => void run(onFinish)}>{tools.every(({ state }) => state === "connected") ? common.done : say.later}</Button>
      </div>
    </Frame>
  );
}
