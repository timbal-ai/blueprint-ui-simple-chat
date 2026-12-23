import { Meter } from "@/house/figures/marks";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Frame } from "./frame";
import { useAction, type Action, type Choice } from "./model";

export interface LimitReachedProps {
  blocked: string;
  limits: readonly (Choice & { used: number; maximum: number })[];
  /** Open a recovery path, never purchase or delete from this notice. */
  choices: readonly (Choice & { onOpen: Action })[];
}

export function LimitReached({ blocked, limits, choices }: LimitReachedProps) {
  const say = words.work.access.limits;
  const { busy, run } = useAction();
  return (
    <Frame title={say.title} detail={blocked}>
      {limits.map(({ id, label, used, maximum }) => (
        <div key={id} className="grid gap-1.5">
          <div className="flex flex-wrap justify-between gap-1">
            <p className="font-medium">{label}</p>
            <span className="tabular-nums">{num(used)} / {num(maximum)}</span>
          </div>
          <Meter className="w-full" value={maximum > 0 ? used / maximum : 1} />
          {used >= maximum ? <p className="text-xs text-destructive">{say.full}</p> :
            <p className="text-xs text-ink-secondary">{say.available} · {num(maximum - used)}</p>}
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {choices.map(({ id, label, onOpen }, index) => <Button variant={index ? "outline" : "primary"} key={id} disabled={busy} onClick={() => void run(onOpen)}>{label}</Button>)}
      </div>
    </Frame>
  );
}
