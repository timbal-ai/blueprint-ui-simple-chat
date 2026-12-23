import { Plus } from "@/house/icons";
import { LaunchMenu } from "./launch-menu";
import { attempt, moveFocus, type Action } from "./moving";

export function QuickActions({ label, actions }: { label: string; actions: readonly Action[] }) {
  if (!actions.length) return null;
  return <LaunchMenu round label={label} trigger={<Plus className="size-5" />}>
    {close => <div onKeyDown={moveFocus}>{actions.map(action =>
      <button type="button" key={action.id} className="launch-row w-full [&>svg]:size-4"
        onClick={() => { close(); void attempt(action.onSelect); }}>{action.icon}{action.label}</button>)}</div>}
  </LaunchMenu>;
}
