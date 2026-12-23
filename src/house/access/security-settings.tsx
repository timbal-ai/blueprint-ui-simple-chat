import { useState } from "react";
import { ConfirmButton, ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { SettingsRow } from "@/house/controls/settings-row";
import { Dialog } from "@/house/controls/dialog";
import { Meter } from "@/house/figures/marks";
import { today, time, dateTime, dayMonthYear, num } from "@/house/format";
import { StatusBadge } from "@/house/state/status-badge";
import { Lock, Globe, History, Laptop, Phone, ShieldCheck } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { PasswordInput } from "@/stacks/ui/password-input";
import { GlyphButton } from "@/house/controls/glyph-button";
import { Trash } from "@/house/icons";
import { Input } from "@/stacks/ui/input";
import { Line } from "./frame";
import { PermissionMark, PreferencePanel, CopyGlyph } from "./preference-panel";
import { useAction, passwordChecks, type Action, type Choice } from "./model";
import { save } from "@/house/confirm/save";
type Device = Choice & { detail?: string; flagged?: boolean; kind?: "mobile" | "browser" | "computer"; reason?: string };
export interface SessionPolicy {
  notify: boolean;
  idle: boolean;
}
export interface SecuritySettingsProps {
  twoStep: boolean;
  passkeys: readonly Device[];
  sessions: readonly (Device & { lastSeen: string; current?: boolean })[];
  history: readonly (Device & { at: string; allowed: boolean })[];
  onTwoStep: (enabled: boolean) => void | Promise<void>;
  onAdd: Action;
  onRemove: (id: string) => void | Promise<void>;
  onSignOut: (id: string) => void | Promise<void>;
  email?: string;
  password?: { changed: string; age: number; expired: boolean; change: (current: string, next: string) => void | Promise<void> };
  factors?: readonly Device[];
  recovery?: { remaining: number; total: number; date: string; replace: () => Promise<string[]> };
  onSignOutOthers?: Action;
  onRegister?: (name: string) => void | Promise<void>;
  policy?: SessionPolicy;
  onPolicy?: (v: SessionPolicy) => void | Promise<void>;
}
export function SecuritySettings(props: SecuritySettingsProps) {
  const { twoStep, passkeys, sessions, history, onTwoStep, onAdd, onRemove, onSignOut, password, email, recovery, policy, onPolicy } =
    props;
  const { guidance: g, security: s, protection: p, portal, common } = words.work.access,
    labels = words.parts.talk.security;
  const [index, select] = useState(0),
    [flag, filter] = useState(false),
    [edit, show] = useState(false),
    [current, enter] = useState(""),
    [next, change] = useState(""),
    [repeat, match] = useState(""),
    [codes, setCodes] = useState<string[]>([]),
    [adding, add] = useState(false),
    [device, setDevice] = useState("");
  const { busy, run, confirm } = useAction();
  const tabs = [
    { label: labels.methods, icon: <Lock /> },
    { label: s.sessions, icon: <Laptop /> },
    { label: s.history, icon: <History /> },
  ];
  const alerts = sessions.filter((x) => x.flagged),
    last = history.find((x) => x.allowed),
    items = history.filter((x) => !flag || !x.allowed || x.flagged);
  const checks = [
    { ok: twoStep, label: s.two, index: 0 },
    { ok: !!passkeys.length, label: `${s.keys} · ${num(passkeys.length)}`, index: 0 },
    ...(password ? [{ ok: !password.expired, label: `${portal.password} · ${num(password.age)} ${p.days}`, index: 0 }] : []),
    { ok: !alerts.length, label: `${p.review} · ${num(alerts.length)}`, index: 1 },
  ];
  const [removing, removeKey] = useState<string>();
  const removal = passkeys.find((x) => x.id === removing);
  const dates = new Map<string, typeof items>();
  for (const item of items) {
    const date = today(new Date(item.at));
    const group = dates.get(date);
    if (group) group.push(item);
    else dates.set(date, [item]);
  }
  const score = checks.filter((x) => x.ok).length;
  const remove = (act: string, label: string, action: Action, primary = false) => (
    <ConfirmButton
      danger
      variant={primary ? "primary" : "outline"}
      disabled={busy}
      act={act}
      title={`${act} · ${label}?`}
      onConfirm={() => confirm(action)}
    />
  );
  function reset() {
    show(false);
    enter("");
    change("");
    match("");
  }
  return (
    <PreferencePanel
      mark={<ShieldCheck />}
      title={s.title}
      detail={email}
      tabs={tabs}
      index={index}
      select={select}
      aside={
        <>
          <div className="space-y-2">
            <p>
              <span className="flex flex-wrap items-center justify-between gap-1">
                {p.score}
                <StatusBadge tone={score < checks.length ? "warning" : "neutral"}>
                  {score < checks.length ? p.review : labels.enabled} · {num(score)} / {num(checks.length)}
                </StatusBadge>
              </span>
            </p>
            <Meter className="w-full" value={score / checks.length} />
          </div>
          <div>
            {checks.map((x) => (
              <button
                key={x.label}
                onClick={() => select(x.index)}
                className="flex w-full items-center gap-2 rounded-lg py-2 text-start hover:bg-fill"
              >
                <PermissionMark ok={x.ok} review />
                {x.label}
              </button>
            ))}
          </div>
          {last && (
            <div className="mt-auto space-y-2 rounded-xl border border-hairline bg-card p-3">
              <p className="text-xs text-ink-secondary">
                <ShieldCheck className="mr-1 inline size-4" />
                {p.last} · {dateTime(last.at)}
              </p>
              {last.label}
              <p>{last.detail}</p>
              <p className="text-xs text-ink-secondary">{email}</p>
            </div>
          )}
        </>
      }
    >
      {index === 0 && (
        <>
          {password && (
            <Line
              label={portal.password}
              detail={`${p.changed} · ${dayMonthYear(password.changed)} ${password.expired ? `· ${p.review}` : ""}`}
            >
              <Button variant="outline" disabled={busy} onClick={() => show(true)}>
                {p.change}
              </Button>
            </Line>
          )}
          <Line label={s.two} detail={twoStep ? labels.enabled : labels.disabled}>
            {twoStep ? (
              remove(s.disable, s.two, () => onTwoStep(false))
            ) : (
              <Button disabled={busy} onClick={() => void run(() => onTwoStep(true))}>
                {s.enable}
              </Button>
            )}
          </Line>
          {twoStep && (
            <div className="space-y-3 pl-4">
              {props.factors?.map((x) => (
                <Line key={x.id} label={x.label} detail={x.detail} />
              ))}
              {recovery && (
                <Line
                  label={p.codes}
                  detail={`${p.remaining} · ${num(recovery.remaining)} / ${num(recovery.total)} · ${dayMonthYear(recovery.date)}`}
                >
                  <ConfirmButton
                    variant="outline"
                    act={p.reset}
                    title={`${p.reset}?`}
                    description={p.codes}
                    onConfirm={() => confirm(async () => setCodes(await recovery.replace()))}
                  />
                </Line>
              )}
            </div>
          )}
          <Line label={s.keys}>
            <Button variant="outline" disabled={busy} onClick={() => (props.onRegister ? add(true) : void run(onAdd))}>
              {s.add}
            </Button>
          </Line>
          {passkeys.map((x) => (
            <Line key={x.id} label={x.label} detail={x.detail}>
              <GlyphButton disabled={busy} label={`${s.remove} · ${x.label}`} aria-haspopup="dialog" onClick={() => removeKey(x.id)}>
                <Trash />
              </GlyphButton>
            </Line>
          ))}
        </>
      )}
      {index === 1 && (
        <>
          {props.onSignOutOthers && sessions.some((x) => !x.current) && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-ink-secondary">
                {g.sessions} · {num(sessions.length)}
              </span>
              {remove(p.others, s.sessions, props.onSignOutOthers)}
            </div>
          )}
          {!sessions.length && common.empty}
          {!!sessions.length && (
            <div className="overflow-hidden rounded-2xl border border-hairline">
              {sessions.map((x) => {
                const Icon = x.kind === "mobile" ? Phone : x.kind === "browser" ? Globe : Laptop;
                return (
                  <div
                    key={x.id}
                    data-review={!!x.flagged}
                    className="flex flex-wrap items-center gap-3 p-4 data-[review=true]:bg-surface-sunken"
                  >
                    <span className="grid size-9 place-items-center rounded-xl border border-hairline bg-card">
                      <Icon className="size-5" />
                    </span>
                    <div className="min-w-32 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
                        {x.label}
                        {x.current && <StatusBadge progress="complete">{s.current}</StatusBadge>}
                        {x.flagged && <StatusBadge tone="warning">{x.reason ?? p.review}</StatusBadge>}
                      </div>
                      <p className="mt-1 text-xs text-ink-secondary">{x.detail}</p>
                      <p className="text-xs text-ink-secondary">
                        {dateTime(x.lastSeen)}
                        {x.flagged && !x.current && ` · ${g.check}`}
                      </p>
                    </div>
                    {!x.current && remove(s.end, x.label, () => onSignOut(x.id), x === alerts.find((item) => !item.current))}
                  </div>
                );
              })}
            </div>
          )}
          {policy && onPolicy && (
            <div className="rounded-2xl border border-hairline px-4">
              {(["notify", "idle"] as const).map((key) => (
                <SettingsRow
                  key={key}
                  variant="switch"
                  label={p[key]}
                  description={key === "notify" ? g.notify : g.idle}
                  checked={policy[key]}
                  onCheckedChange={(v) =>
                    void save({
                      send: async () => onPolicy({ ...policy, [key]: v }),
                      undo: async () => onPolicy(policy),
                      done: common.saved,
                    })
                  }
                />
              ))}
            </div>
          )}
        </>
      )}
      {index === 2 && (
        <>
          <SegmentedControl
            aria-label={s.history}
            value={String(flag)}
            options={[
              { value: "false", label: p.all },
              { value: "true", label: p.flagged },
            ]}
            onValueChange={(v) => filter(v === "true")}
          />
          {!items.length && common.empty}
          {[...dates].map(([date, group]) => (
            <section key={date} className="space-y-2">
              <h4 className="text-xs font-medium text-ink-secondary">{dayMonthYear(date)}</h4>
              <div className="rounded-xl border border-hairline">
                {group.map((x) => (
                  <div key={x.id} className="flex flex-wrap items-center gap-2 p-3">
                    <div className="mr-auto">
                      <p className="text-sm font-medium">{x.label}</p>
                      <p className="text-xs text-ink-secondary">{x.detail}</p>
                    </div>
                    <span className="text-xs text-ink-secondary">{time(x.at)}</span>
                    <StatusBadge tone={x.flagged ? "warning" : "neutral"} progress={x.allowed ? "complete" : "none"}>
                      {x.flagged ? p.review : x.allowed ? s.allowed : s.denied}
                    </StatusBadge>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
      {removal && (
        <ConfirmDialog
          open
          danger
          act={s.remove}
          title={`${s.remove} · ${removal.label}?`}
          onClose={() => removeKey(undefined)}
          onConfirm={() => confirm(() => onRemove(removal.id))}
        />
      )}
      {password && (
        <ConfirmDialog
          open={edit}
          onClose={reset}
          title={p.change}
          act={p.change}
          disabled={!current || current === next || next !== repeat || !passwordChecks(next).every(Boolean)}
          onConfirm={() => confirm(() => password.change(current, next))}
        >
          <div className="space-y-3">
            <PasswordInput label={p.current} autoComplete="current-password" value={current} meter={false} onValueChange={enter} />
            <PasswordInput
              label={portal.fresh}
              autoComplete="new-password"
              value={next}
              onValueChange={change}
              rules={portal.rules.map((label, i) => ({ label, test: (v) => passwordChecks(v)[i] }))}
            />
            <PasswordInput
              label={p.confirm}
              autoComplete="new-password"
              value={repeat}
              meter={false}
              error={repeat && repeat !== next ? p.mismatch : undefined}
              onValueChange={match}
            />
          </div>
        </ConfirmDialog>
      )}
      {props.onRegister && (
        <ConfirmDialog
          open={adding}
          onClose={() => {
            add(false);
            setDevice("");
          }}
          act={s.add}
          title={s.add}
          disabled={!device.trim()}
          onConfirm={() => confirm(() => props.onRegister?.(device.trim()))}
        >
          <Input label={p.name} value={device} onValueChange={setDevice} />
        </ConfirmDialog>
      )}
      <Dialog
        open={!!codes.length}
        title={p.codes}
        onOpenChange={() => setCodes([])}
        footer={<Button onClick={() => setCodes([])}>{common.done}</Button>}
      >
        <div className="grid grid-cols-2 gap-2">
          {codes.map((x) => (
            <code key={x}>{x}</code>
          ))}
        </div>
        <CopyGlyph value={codes.join("\n")} label={p.codes} />
      </Dialog>
    </PreferencePanel>
  );
}
