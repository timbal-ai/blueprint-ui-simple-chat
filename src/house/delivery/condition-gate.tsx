import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { num } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { Bullet, Frame } from "./frame";
import { confirmed, passes, position, type Action, type Condition } from "./model";

export type { Condition } from "./model";
interface Decision { act: string; question: string; onConfirm: Action }
export interface ConditionGateProps {
  label: string;
  checks: readonly Condition[];
  proceed: Decision;
  withdraw: Decision;
  outcome?: string;
  className?: string;
}

export function ConditionGate({ label, checks, proceed, withdraw, outcome, className }: ConditionGateProps) {
  const say = words.work.delivery.gate;
  const count = checks.filter(passes).length;
  const ready = !!checks.length && count === checks.length;
  return (
    <Frame title={label} className={className} aside={checks.length ? `${num(count)} / ${num(checks.length)}` : null}>
      {!checks.length && <PanelEmpty>{say.none}</PanelEmpty>}
      <ul className="divide-y divide-hairline px-4">
        {checks.map(check => (
          <li key={check.id} className="py-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              {check.label}
              <span className={passes(check) ? "font-medium" : "font-medium text-destructive"}>{check.format(check.value)}</span>
            </div>
            {check.scale && <Bullet value={position(check.value, check.scale)} marker={position(check.limit, check.scale)} />}
            <div className="flex justify-between gap-2 text-xs text-ink-secondary">
              {check.scale && <span>{check.format(check.scale[0])}</span>}
              <span>{say[check.direction]} {check.format(check.limit)}</span>
              {check.scale && <span>{check.format(check.scale[1])}</span>}
            </div>
          </li>
        ))}
      </ul>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline px-4 py-3">
        <span role="status">{outcome ?? (ready ? say.ready : say.hold)}</span>
        {!outcome && <div className="flex flex-wrap gap-2">
          <ConfirmButton danger variant="outline" act={withdraw.act} title={withdraw.question} onConfirm={() => confirmed(withdraw.onConfirm)} />
          <ConfirmButton disabled={!ready} act={proceed.act} title={proceed.question} onConfirm={() => confirmed(proceed.onConfirm)} />
        </div>}
      </footer>
    </Frame>
  );
}
