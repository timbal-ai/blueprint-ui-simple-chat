import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { toast } from "@/house/controls/toast";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { Frame, Line } from "./frame";
import { useAction, type Choice } from "./model";

/** Metadata only. The API returns the actual key once, separately from this list. */
export interface KeySummary extends Choice { lastFour: string; requests: number }
export interface ApiKeysProps {
  keys: readonly KeySummary[];
  onCreate: (name: string) => string | Promise<string>;
  onRevoke: (id: string) => void | Promise<void>;
}

export function ApiKeys({ keys, onCreate, onRevoke }: ApiKeysProps) {
  const { keys: say, common } = words.work.access;
  const { busy, run, confirm } = useAction();
  const [name, setName] = useState("");
  const [once, setOnce] = useState<string>();
  return (
    <Frame title={say.title}>
      {once ? (
        <div className="grid gap-3">
          <p role="status">{say.once}</p>
          <code className="select-all break-all">{once}</code>
          <div className="flex gap-2">
            <Button disabled={busy} onClick={() => void run(async () => {
              await navigator.clipboard.writeText(once);
              setOnce(undefined);
              toast.success(say.copied);
            })}>{say.copy}</Button>
            <Button variant="ghost" disabled={busy} onClick={() => setOnce(undefined)}>{common.done}</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2 @sm:flex-row @sm:items-end">
          <Input className="min-w-0 flex-1" value={name} onValueChange={setName} label={say.name} autoComplete="off" maxLength={80} disabled={busy} />
          <ConfirmButton act={say.create} title={`${say.create}?`} description={name.trim()} disabled={busy || !name.trim()}
            onConfirm={() => confirm(async () => {
              const key = await onCreate(name.trim());
              if (!key) throw new Error();
              setOnce(key);
              setName("");
            })} />
        </div>
      )}
      {keys.length ? <p className="text-xs text-ink-secondary">{say.month}</p> : <p>{common.empty}</p>}
      {keys.map(({ id, label, lastFour, requests }) => (
        <Line key={id} label={label} detail={`•••• ${lastFour.slice(-4)}`}>
          <span className="mr-2 tabular-nums">{num(requests)}</span>
          <ConfirmButton variant="outline" danger act={say.revoke} title={`${say.revoke} ${label}?`} description={say.warning}
            disabled={busy || !!once} onConfirm={() => confirm(() => onRevoke(id))} />
        </Line>
      ))}
    </Frame>
  );
}
