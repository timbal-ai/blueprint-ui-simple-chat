import { BlockHeader } from "@/house/layout/block-header";
import { Check, Folder, Lock } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { Fragment, useState, type ReactNode } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Input } from "@/stacks/ui/input";
import { Textarea } from "@/stacks/ui/textarea";
import { Caption, StartLayout } from "./start-layout";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Switch } from "@/stacks/ui/switch";
import { Avatar } from "@/stacks/ui/avatar";
import { Select } from "@/house/controls/select";
import { recipients, useAction, type Choice } from "./model";

export interface SetupWizardProps {
  topics: readonly (Choice & { icon?: ReactNode; value?: string })[];
  /** Create, invite and navigate only after the API accepts the setup. */
  initial?: {
    name: string;
    host: string;
    domain: string;
    owner: string;
    ownerEmail?: string;
    names?: Record<string, string>;
    isAvailable?: (address: string) => boolean;
    emails: string[];
    regions: string[];
    sizes: string[];
    roles: string[];
    description: string;
  };
  onFinish: (setup: {
    name: string;
    topics: string[];
    emails: string[];
    address?: string;
    region?: string;
    join?: boolean;
    size?: string;
    role?: string;
    rolesByEmail?: Record<string, string>;
  }) => void | Promise<void>;
}

export function SetupWizard({ topics, onFinish, initial }: SetupWizardProps) {
  const { setup: say, common } = words.work.access;
  const t = words.work.access.start;
  const [name, setName] = useState(initial?.name ?? "");
  const [chosen, setChosen] = useState<string[]>(initial ? topics.map((x) => x.id) : []);
  const [text, setText] = useState(initial?.emails.join(", ") ?? "");
  const [custom, setCustom] = useState<string>();
  const [join, setJoin] = useState(true);
  const [region, setRegion] = useState(initial?.regions[0] ?? "");
  const [size, setSize] = useState(initial?.sizes[0] ?? "");
  const role = initial?.roles[0] ?? "";
  const [roles, setRoles] = useState<Record<string, string>>({});
  const address =
    custom ??
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  const syntax = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(address) && address.length <= 63;
  const available = syntax ? initial?.isAvailable?.(address) : undefined;
  const correct = !!name.trim() && (!initial || (syntax && available !== false));
  const options = (list: string[]) => list.map((value) => ({ value, label: value }));
  const [step, setStep] = useState(0);
  const { busy, confirm } = useAction();
  const emails = recipients(text);
  const rolesByEmail = Object.fromEntries((emails ?? []).map((email) => [email, roles[email] ?? role]));
  const members = [
    ...(initial ? [{ name: initial.owner, email: initial.ownerEmail, role: words.work.access.denied.owner }] : []),
    ...(emails ?? []).map((email) => ({ name: initial?.names?.[email] ?? email.split("@")[0], email, role: rolesByEmail[email] })),
  ];
  const selected = chosen.filter((id) => topics.some((topic) => topic.id === id));
  const action = emails?.length ? say.send : say.create;
  const valid = correct && (!topics.length || selected.length);
  const stages = topics.length ? [0, 1, 2] : [0, 2];
  const current = stages[Math.min(step, stages.length - 1)];
  return (
    <StartLayout
      wide
      heading={<BlockHeader title={t.setup} line={initial?.description} />}
      side={
        <div className="min-w-0 overflow-hidden rounded-2xl border border-hairline bg-card">
          <div className="flex items-center gap-2 border-b border-hairline px-3 py-2 text-xs text-ink-secondary">
            <span className="flex min-w-0 flex-1 items-center gap-1 rounded-lg bg-surface-sunken px-2 py-1">
              <Lock className="size-3 shrink-0" />
              <span className="wrap-anywhere">
                {initial?.host}
                {address}
              </span>
            </span>
            <span className="max-lg:sr-only">{t.preview}</span>
          </div>
          <div className="grid gap-4 p-4">
            <div className="flex items-center gap-3 rounded-xl bg-surface-sunken p-3">
              <Avatar name={name || t.workspace} />
              <Caption title={name || t.workspace} detail={initial && `${region} · ${join ? `@${initial.domain}` : t.private}`} />
            </div>
            <div className="grid gap-2 border-y border-hairline py-4">
              <p className="flex justify-between text-xs text-ink-secondary">
                {t.spaces}
                <span>{size}</span>
              </p>
              {topics
                .filter((x) => selected.includes(x.id))
                .map((x) => (
                  <div className="flex items-center gap-2" key={x.id}>
                    <span className="grid size-7 place-items-center rounded-lg bg-surface-sunken">{x.icon ?? <Folder />}</span>
                    {x.label}
                    <span className="ml-auto text-xs text-ink-secondary">{x.value ?? num(0)}</span>
                  </div>
                ))}
            </div>
            <p className="flex justify-between text-xs text-ink-secondary">
              {t.members}
              <span>{num(members.length)}</span>
            </p>
            {members.map((m, i) => (
              <div key={i + ":" + m.email} className="flex items-start gap-2">
                <Avatar name={m.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <p className="text-sm font-medium">{m.name}</p>
                    {m.role && <StatusBadge>{m.role}</StatusBadge>}
                  </div>
                  <p className="text-xs text-ink-secondary">{m.email}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      }
    >
      <div className="flex items-center gap-1">
        {stages.map((s, i) => (
          <Fragment key={s}>
            {i > 0 && <span aria-hidden className="h-px flex-1 bg-hairline" />}
            <button
              type="button"
              aria-current={s === current ? "step" : undefined}
              disabled={i > step}
              onClick={() => setStep(i)}
              className="flex min-h-11 items-center gap-2 text-body disabled:text-ink-secondary"
            >
              <span
                className={`grid size-6 place-items-center rounded-full border ${s === current ? "border-brand text-brand" : "border-hairline"}`}
              >
                {i < step ? <Check /> : num(i + 1)}
              </span>
              <span className={s === current ? "font-medium" : "max-sm:sr-only"}>{[t.workspace, t.team, say.invite][s]}</span>
            </button>
          </Fragment>
        ))}
      </div>
      <h3 className="text-heading font-medium">{[t.workspace, say.work, say.invite][current]}</h3>
      {current === 0 && (
        <>
          <Input label={say.name} value={name} onValueChange={setName} autoComplete="organization" />
          {initial && (
            <>
              <Input
                label={`${t.address} · ${initial.host}`}
                value={address}
                onValueChange={setCustom}
                hint={t.rules}
                suffix={available ? <Check className="text-success-text" aria-label={words.work.access.finish.free} /> : undefined}
                error={!syntax ? t.rules : available === false ? words.work.access.finish.taken : undefined}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                {t.region}
                <SegmentedControl aria-label={t.region} options={options(initial.regions)} value={region} onValueChange={setRegion} />
              </div>
              <Switch
                checked={join}
                onCheckedChange={setJoin}
                label={`${t.join} @${initial.domain}`}
                description={join ? role : t.private}
              />
            </>
          )}
        </>
      )}
      {current === 1 && initial && <Select label={t.size} options={options(initial.sizes)} value={size} onValueChange={setSize} />}
      {current === 1 &&
        topics.map(({ id, label }) => (
          <Checkbox
            key={id}
            label={label}
            checked={selected.includes(id)}
            onCheckedChange={(checked) => setChosen(checked ? [...selected, id] : selected.filter((item) => item !== id))}
          />
        ))}
      {current === 2 && <Textarea label={say.emails} value={text} onValueChange={setText} error={emails ? undefined : say.invalid} />}
      {current === 2 &&
        initial &&
        emails?.map((email) => (
          <div key={email} className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium">{email}</span>
            <div className="w-36">
              <Select
                aria-label={`${t.role} · ${email}`}
                options={options(initial.roles)}
                value={rolesByEmail[email]}
                onValueChange={(v) => setRoles((prev) => ({ ...prev, [email]: v }))}
              />
            </div>
          </div>
        ))}
      <div className="mt-auto flex flex-wrap justify-end gap-2 border-t border-hairline pt-4">
        {step > 0 && (
          <Button variant="ghost" onClick={() => setStep(step - 1)}>
            {common.back}
          </Button>
        )}
        {current !== 2 ? (
          <Button disabled={current === 0 ? !correct : !selected.length} onClick={() => setStep(step + 1)}>
            {common.next}
          </Button>
        ) : (
          <ConfirmButton
            act={action}
            title={`${action}?`}
            description={[name.trim(), ...(emails ?? []).map(email => rolesByEmail[email] ? `${email} (${rolesByEmail[email]})` : email)].join(" · ")}
            disabled={busy || !emails || !valid}
            onConfirm={() =>
              confirm(() =>
                onFinish({
                  name: name.trim(),
                  topics: selected,
                  emails: emails ?? [],
                  ...(initial ? { address, join, region, size, role, rolesByEmail } : {}),
                }),
              )
            }
          />
        )}
      </div>
    </StartLayout>
  );
}
