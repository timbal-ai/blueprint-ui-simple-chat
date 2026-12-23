import { BlockHeader } from "@/house/layout/block-header";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { useState } from "react";
import { Switch } from "@/stacks/ui/switch";
import { num } from "@/house/format";
import { Distribution, People } from "./start-layout";
import { useAction, type Action, type Choice } from "./model";

export interface ConnectToolsProps {
  tools: readonly (Choice & {
    sync: string;
    state: "connected" | "expired" | "available";
    users?: string[];
    destination?: string;
    deferred?: boolean;
    scopes?: (Choice & { detail: string; enabled: boolean })[];
  })[];
  /** Resolve with a way to undo the connection. */
  onConnect: (id: string, scopes: string[]) => Action | Promise<Action>;
  onDisconnect?: (id: string) => Action | Promise<Action>;
  onFinish: Action;
}

export function ConnectTools({ tools, onConnect, onFinish, onDisconnect }: ConnectToolsProps) {
  const { tools: say, common } = words.work.access;
  const { busy, run } = useAction();
  const t = words.work.access.start;
  const [picked, pick] = useState<string>();
  const [later, setLater] = useState(() => tools.filter((x) => x.deferred).map((x) => x.id));
  const [draft, setDraft] = useState<Record<string, string[]>>({});
  const list = [...tools].sort((a, b) => (b.users?.length ?? 0) - (a.users?.length ?? 0));
  const linked = list.filter((x) => x.state === "connected").length;
  const pending = list.filter((x) => x.state !== "connected" && !later.includes(x.id));
  const tool = list.find((x) => x.id === picked) ?? pending[0] ?? list[0];
  if (!tool) return <p>{common.empty}</p>;
  const { id, label, scopes = [], state, users = [] } = tool;
  const active = draft[id] ?? scopes.filter((x) => x.enabled).map((x) => x.id);
  function apply(remove = false) {
    void run(async () => {
      const undo = await (remove && onDisconnect ? onDisconnect(id) : onConnect(id, active));
      setLater((prev) => prev.filter((x) => x !== id));
      toast.success(`${label} · ${common.saved}`, { action: { label: common.undo, onClick: () => void run(undo) } });
      pick(undefined);
    });
  }
  return (
    <section className="rounded-(--r-card) bg-card p-5 text-body shadow-(--shadow-surface) max-sm:[&_button:not([role])]:min-h-11!">
      <BlockHeader
        className="mb-5"
        title={say.title}
        line={words.work.access.recoveryHints.scope}
        aside={
          <div className="grid gap-2 text-xs">
            {say.connected} · {num(linked)} / {num(list.length)}
            <Distribution values={[linked]} total={list.length} />
          </div>
        }
      />
      <div className="flex flex-col gap-5 md:flex-row">
        <div className="flex flex-col md:w-60">
          {list.map((x) => (
            <button
              key={x.id}
              disabled={busy}
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-fill aria-pressed:bg-surface-sunken"
              onClick={() => pick(x.id)}
              aria-pressed={id === x.id}
            >
              <span className="grid size-8 place-items-center rounded-lg border border-hairline bg-card">{x.label[0]}</span>
              <span>
                <span className="text-sm font-medium text-ink">{x.label}</span>
                <span className="block text-xs text-ink-secondary">
                  {x.state === "connected"
                    ? `✓ ${say.connected}`
                    : later.includes(x.id)
                      ? t.later
                      : `${t.using} · ${num(x.users?.length ?? 0)}`}
                </span>
              </span>
            </button>
          ))}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 text-xs">
            {t.pending} · {num(pending.length)}
            <Button size="sm" variant="outline" disabled={busy} onClick={() => void run(onFinish)}>
              {pending.length ? t.skipAll : common.done}
            </Button>
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4 rounded-xl bg-surface-sunken p-5">
          <div>
            <h3 className="text-figure font-semibold">{label}</h3>
            <p className="mt-1 text-body text-ink-secondary">{tool.destination}</p>
          </div>
          {!!users.length && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
              <People names={users} />
              {users.join(" · ")}
            </div>
          )}
          {!!scopes.length && (
            <p className="flex justify-between border-t border-hairline pt-4 text-heading font-medium">
              {t.scopes}
              <span>
                {num(active.length)} / {num(scopes.length)}
              </span>
            </p>
          )}
          {scopes.map((x) => (
            <Switch
              key={x.id}
              side="left"
              label={x.label}
              description={x.detail}
              disabled={busy}
              checked={active.includes(x.id)}
              onCheckedChange={(on) => setDraft({ ...draft, [id]: on ? [...active, x.id] : active.filter((a) => a !== x.id) })}
            />
          ))}
          <p className="text-xs text-ink-secondary">{tool.sync}</p>
          <div className="mt-auto flex flex-wrap gap-2 pt-4">
            {(state !== "connected" || !!scopes.length) && (
              <Button disabled={busy || (!!scopes.length && !active.length)} onClick={() => apply()}>
                {state === "connected" ? t.update : state === "expired" ? say.reconnect : `${say.connect} ${label}`}
              </Button>
            )}
            {state === "connected" ? (
              onDisconnect && (
                <Button variant="outline" disabled={busy} onClick={() => apply(true)}>
                  {t.disconnect}
                </Button>
              )
            ) : (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => {
                  setLater(later.includes(id) ? later.filter((x) => x !== id) : [...later, id]);
                  pick(undefined);
                }}
              >
                {later.includes(id) ? common.undo : say.later}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
