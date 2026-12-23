import { StatusBadge } from "@/house/state/status-badge";
import { ShieldCheck } from "@/house/icons";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { num } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { Bullet, Frame } from "./frame";
import { confirmed, passes, position, type Action, type Condition } from "./model";

export type { Condition } from "./model";
interface Decision {
  act: string;
  question: string;
  onConfirm: Action;
}
export interface ConditionGateProps {
  label: string;
  checks: readonly Condition[];
  proceed: Decision;
  withdraw: Decision;
  context?: string;
  rollout?: string;
  facts?: readonly { label: string; value: string }[];
  outcome?: string;
  className?: string;
}

export function ConditionGate({
  label,
  checks,
  proceed,
  withdraw,
  context,
  rollout,
  facts,
  outcome,
  className,
}: ConditionGateProps) {
  const say = words.work.delivery.gate;
  const count = checks.filter(passes).length;
  const ready = !!checks.length && count === checks.length;
  return (
    <Frame
      mark={<ShieldCheck />}
      title={label}
      className={className}
      line={context}
      state={
        rollout || checks.length ? (
          <StatusBadge progress="partial">{rollout ?? `${num(count)} / ${num(checks.length)}`}</StatusBadge>
        ) : null
      }
    >
      {" "}
      {!checks.length && <PanelEmpty>{say.none}</PanelEmpty>}
      <div className="grid gap-x-10 pb-3 @lg:grid-cols-2">
        <ul>
          {checks.map((check) => (
            <li key={check.id} className="py-1">
              <div
                className={
                  check.scale
                    ? "flex flex-wrap items-baseline gap-2 text-ink-secondary"
                    : "flex flex-wrap items-center justify-between gap-x-4"
                }
              >
                {check.label}
                <span
                  className={`${check.scale ? "order-first text-display" : ""} font-medium ${passes(check) ? "text-ink" : "text-(--tone-warning-fg)"}`}
                >
                  {check.format(check.value)}
                </span>
              </div>
              {check.scale && (
                <Bullet
                  value={position(check.value, check.scale)}
                  marker={position(check.limit, check.scale)}
                  markerLabel={`${say[check.direction]} ${check.format(check.limit)}`}
                />
              )}
              <div className="flex justify-between gap-2 text-xs text-ink-secondary">
                {check.scale && <span>{check.format(check.scale[0])}</span>}
                {!check.scale && (
                  <span>
                    {say[check.direction]} {check.format(check.limit)}
                  </span>
                )}
                {check.scale && <span>{check.format(check.scale[1])}</span>}
              </div>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 pt-2">
          {facts?.map((fact) => (
            <div className="grid grid-cols-2 gap-3" key={fact.label}>
              <dt className="text-ink-secondary">{fact.label}</dt>
              <dd className="font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4">
        <span role="status">
          {outcome ?? (
            <StatusBadge tone={ready ? "neutral" : "warning"} progress={ready ? "complete" : "none"}>
              {ready ? say.ready : say.hold}
            </StatusBadge>
          )}
        </span>
        {!outcome && (
          <div className="flex flex-wrap gap-2">
            <ConfirmButton
              danger
              variant="outline"
              act={withdraw.act}
              title={withdraw.question}
              onConfirm={() => confirmed(withdraw.onConfirm)}
            />
            <ConfirmButton
              disabled={!ready}
              act={proceed.act}
              title={proceed.question}
              onConfirm={() => confirmed(proceed.onConfirm)}
            />
          </div>
        )}
      </footer>
    </Frame>
  );
}
