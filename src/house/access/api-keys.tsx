import { useState } from "react";
import { ConfirmButton, ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { Dialog } from "@/house/controls/dialog";
import { Select } from "@/house/controls/select";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Meter } from "@/house/figures/marks";
import { toast } from "@/house/controls/toast";
import { num, compact, pct, dayMonth, dayMonthYear, signed, addDays } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Input } from "@/stacks/ui/input";
import { StatusBadge } from "@/house/state/status-badge";
import { GlyphButton } from "@/house/controls/glyph-button";
import { Copy, Lock, Plus } from "@/house/icons";
import { PermissionMark, PreferencePanel } from "./preference-panel";
import { useAction, type Choice } from "./model";
export interface KeyOptions {
  environment: "live" | "test";
  scopes: string[];
  days: number;
}
export interface KeySummary extends Choice {
  lastFour: string;
  requests: number;
  environment?: "live" | "test";
  scopes?: readonly string[];
  revoked?: string;
  expires?: string;
  created?: string;
  owner?: string;
  last?: string;
  prefix?: string;
  failed?: number;
  daily?: readonly number[];
}
export interface ApiKeysProps {
  keys: readonly KeySummary[];
  onCreate: (name: string, options?: KeyOptions) => string | Promise<string>;
  onRevoke: (id: string) => void | Promise<void>;
  permissions?: readonly Choice[];
  quota?: { max: number; days: number; elapsed: number; reset: string; previous?: number };
}
export function ApiKeys({ keys, onCreate, onRevoke, permissions = [], quota }: ApiKeysProps) {
  const { guidance: g, keys: s, common, usage: u } = words.work.access,
    { busy, run, confirm } = useAction();
  const [id, pick] = useState(""),
    [open, show] = useState(false),
    [name, setName] = useState(""),
    [once, setOnce] = useState(""),
    [day, hover] = useState<number>();
  const [environment, env] = useState<KeyOptions["environment"]>("test"),
    [scopes, setScopes] = useState<string[]>([]),
    [days, expiry] = useState(30);
  const key = keys.find((x) => x.id === id) ?? keys[0],
    sum = keys.reduce((a, x) => a + x.requests, 0),
    live = keys.reduce((a, x) => a + (x.environment === "live" ? x.requests : 0), 0);
  const elapsed = Math.max(1, quota?.elapsed ?? key?.daily?.length ?? 1),
    length = quota?.days ?? elapsed,
    projected = Math.round((sum * length) / elapsed);
  const daily = key?.daily ?? [],
    max = Math.max(1, ...daily),
    index = day ?? Math.max(0, daily.length - 1);
  const date = (i: number) => (quota ? dayMonth(addDays(quota.reset, i - length)) : num(i + 1));
  const mask = (x: KeySummary) => `${x.prefix ?? ""}••••${x.lastFour.slice(-4)}`;
  return (
    <PreferencePanel
      mark={<Lock />}
      title={s.title}
      detail={g.purpose}
      actions={
        <Button leadingIcon={<Plus />} disabled={busy || !!once} onClick={() => show(true)}>
          {s.create}
        </Button>
      }
      aside={
        <>
          {[false, true].map((revoked) => {
            const list = keys.filter((x) => !!x.revoked === revoked);
            return list.length ? (
              <div key={String(revoked)}>
                <p className="mb-2 text-xs text-ink-secondary">
                  {revoked ? u.revoked : u.active} · {num(list.length)}
                </p>
                {list.map((x) => (
                  <button
                    key={x.id}
                    aria-pressed={key === x}
                    className="flex w-full items-center justify-between gap-2 rounded-xl border border-transparent p-2 text-start hover:bg-fill aria-pressed:border-hairline aria-pressed:bg-card"
                    onClick={() => {
                      pick(x.id);
                      hover(undefined);
                    }}
                  >
                    <span>
                      <span className={revoked ? "text-sm font-medium line-through" : "text-sm font-medium"}>{x.label}</span>
                      <span className="block text-xs text-ink-secondary">
                        {mask(x)} · {x.revoked ? dayMonth(x.revoked) : (x.last ?? u.idle)}
                      </span>
                    </span>
                    <span className="text-end">
                      {compact(x.requests)}
                      <span className="block text-xs text-ink-secondary">{x.environment && u[x.environment]}</span>
                    </span>
                  </button>
                ))}
              </div>
            ) : null;
          })}
          <div className="mt-auto space-y-2 border-t border-hairline pt-3">
            <p className="text-xs">{s.month}</p>
            <span className="text-figure font-medium tabular-nums">{num(sum)}</span>
            {quota && (
              <>
                {" "}
                / {num(quota.max)}
                <Meter className="w-full" value={sum / Math.max(1, quota.max)} />
                <p className="text-xs">
                  {u.projected} · {compact(projected)} · {pct(projected / Math.max(1, quota.max))}
                </p>
                {!!quota.previous && (
                  <p className="text-xs">
                    {signed((sum / quota.previous - 1) * 100, "%")} {u.previous}
                  </p>
                )}
                <div className="grid grid-cols-3 gap-1">
                  {[
                    [u.live, compact(live)],
                    [u.test, compact(sum - live)],
                    [u.resets, dayMonth(quota.reset)],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg border border-hairline bg-card p-2 text-xs">
                      <p className="text-ink-secondary">{label}</p>
                      <strong className="font-medium">{value}</strong>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </>
      }
    >
      {key ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-heading font-medium">
                {key.label} {key.environment && <StatusBadge>{u[key.environment]}</StatusBadge>}
              </h3>
              <p className="text-xs text-ink-secondary">
                {key.created && dayMonthYear(key.created)} · {key.owner}
              </p>
            </div>
            {key.revoked ? (
              `${u.revoked} · ${dayMonthYear(key.revoked)}`
            ) : (
              <ConfirmButton
                key={key.id}
                variant="outline"
                danger
                act={s.revoke}
                title={`${s.revoke} ${key.label}?`}
                description={s.warning}
                disabled={busy || !!once}
                onConfirm={() => confirm(() => onRevoke(key.id))}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <code className="rounded-lg bg-surface-sunken p-2">
              <Lock className="mr-2 inline size-4" />
              {mask(key)}
            </code>
            <p className="text-xs text-ink-secondary">{g.keys}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 border-y border-hairline py-4 @3xl:grid-cols-4">
            {[
              [s.month, num(key.requests), pct(key.requests / (sum || 1))],
              [u.average, num(Math.round(key.requests / elapsed)), `${num(elapsed)} ${u.days}`],
              [u.errors, `${num(((key.failed ?? 0) * 100) / (key.requests || 1), 2)}%`, num(key.failed ?? 0)],
              [u.used, key.last ?? u.idle, key.environment ? u[key.environment] : ""],
            ].map(([label, value, detail]) => (
              <div key={label} className="text-xs text-ink-secondary">
                {label}
                <p className="my-1 text-figure font-medium tabular-nums text-ink data-[main=true]:text-2xl" data-main={label === s.month}>
                  {value}
                </p>
                {detail}
              </div>
            ))}
          </div>
          {!!daily.length && (
            <div>
              <div className="flex justify-between">
                <h3 className="text-heading font-medium">{u.daily}</h3>
                <span>
                  {date(index)} · {num(daily[index] ?? 0)}
                </span>
              </div>
              <div className="my-3 flex h-24 items-end gap-1" onMouseLeave={() => hover(undefined)}>
                {Array.from({ length }, (_, i) => (
                  <button
                    key={i}
                    className="flex h-full min-w-0 flex-1 items-end"
                    aria-label={`${date(i)} · ${num(daily[i] ?? 0)}`}
                    disabled={i >= daily.length}
                    onMouseEnter={() => hover(i)}
                    onFocus={() => hover(i)}
                    onClick={() => hover(i)}
                  >
                    <span
                      className="w-full rounded-sm bg-ink/70 data-[current=true]:bg-brand data-[empty=true]:bg-fill"
                      data-current={i === index}
                      data-empty={!daily[i]}
                      style={{ height: `${Math.max(4, (100 * (daily[i] ?? 0)) / max)}%` }}
                    />
                  </button>
                ))}
              </div>
              <p className="flex justify-between text-xs text-ink-secondary">
                {[1, Math.ceil(length / 2), length].map((x, i) => (
                  <span key={i}>{date(x - 1)}</span>
                ))}
              </p>
            </div>
          )}
          <div className="grid gap-4 @3xl:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-heading font-medium">{g.details}</h3>
              <dl className="space-y-3">
                {[
                  [s.name, key.label],
                  [u.prefix, key.prefix ?? "—"],
                  [u.expires, key.expires ? dayMonthYear(key.expires) : u.never],
                  [u.owner, key.owner ?? "—"],
                ].map(([term, value]) => (
                  <div key={term} className="flex items-baseline gap-3">
                    <dt className="w-24 shrink-0 text-ink-secondary">{term}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            {!!permissions.length && (
              <div className="space-y-3">
                <h3 className="text-heading font-medium">{u.scopes}</h3>
                {permissions.map((x) => (
                  <div key={x.id} className="flex items-center gap-3">
                    <PermissionMark ok={!!key.scopes?.includes(x.id)} />
                    {x.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        common.empty
      )}
      <ConfirmDialog
        open={open}
        onClose={() => show(false)}
        title={s.create}
        act={s.create}
        disabled={busy || !name.trim() || (!!permissions.length && !scopes.length)}
        onConfirm={() =>
          confirm(async () => {
            const value = await onCreate(name.trim(), permissions.length ? { environment, scopes, days } : undefined);
            if (!value) throw new Error();
            setOnce(value);
            setName("");
            setScopes([]);
          })
        }
      >
        <div className="space-y-4">
          <Input label={s.name} value={name} onValueChange={setName} maxLength={80} />
          {!!permissions.length && (
            <>
              <p>{u.environment}</p>
              <SegmentedControl
                aria-label={u.environment}
                options={[
                  { value: "live", label: u.live },
                  { value: "test", label: u.test },
                ]}
                value={environment}
                onValueChange={(v) => env(v === "live" ? "live" : "test")}
              />
              <p>{u.scopes}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {permissions.map((x) => (
                  <Checkbox
                    key={x.id}
                    label={x.label}
                    checked={scopes.includes(x.id)}
                    onCheckedChange={(v) => setScopes(v ? [...scopes, x.id] : scopes.filter((i) => i !== x.id))}
                  />
                ))}
              </div>
              <Select
                label={u.expires}
                options={[7, 30, 90, 365, 0].map((n) => ({ value: String(n), label: n ? `${num(n)} ${u.days}` : u.never }))}
                value={String(days)}
                onValueChange={(v) => expiry(Number(v))}
              />
            </>
          )}
        </div>
      </ConfirmDialog>
      <Dialog
        title={s.once}
        open={!!once}
        onOpenChange={() => setOnce("")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOnce("")}>
              {common.done}
            </Button>
            <GlyphButton
              label={s.copy}
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await navigator.clipboard.writeText(once);
                  setOnce("");
                  toast.success(s.copied);
                })
              }
            >
              <Copy />
            </GlyphButton>
          </>
        }
      >
        <code className="break-all select-all">{once}</code>
      </Dialog>
    </PreferencePanel>
  );
}
