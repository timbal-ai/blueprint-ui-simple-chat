import { Input } from "@/stacks/ui/input";
import { Avatar } from "@/stacks/ui/avatar";
import { Building, Check } from "@/house/icons";
import { useEffect, useState } from "react";
import { Select } from "@/house/controls/select";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { words } from "@/house/locale";
import { num } from "@/house/format";
import { CopyGlyph, PreferencePanel, Picture } from "./preference-panel";
import { usePreferences, useImage, validAddress, options, type Preferences } from "./preferences";
import { useAction, type Action } from "./model";
export interface WorkspacePreferences {
  name: string;
  slug: string;
  language: string;
  logo?: File | null;
}
type AddressResult = "free" | "taken" | "failed";
export interface WorkspaceSettingsProps extends Preferences<WorkspacePreferences> {
  id: string;
  host: string;
  owner: string;
  members: number;
  projects: number;
  storage: string;
  languages: readonly string[];
  unavailable?: readonly string[];
  onCheckAddress?: (slug: string) => Promise<AddressResult>;
  onDelete?: Action;
}
export function WorkspaceSettings(props: WorkspaceSettingsProps) {
  const { id, host, owner, members, projects, storage, languages, onDelete } = props;
  const { prefs: s, setup } = words.work.access,
    form = usePreferences(props),
    { data: v, update } = form,
    src = useImage(v.logo),
    { confirm } = useAction();
  const { onCheckAddress } = props;
  const [result, setResult] = useState<{ slug: string; answer: AddressResult }>();
  const slug = v.slug !== props.value.slug && validAddress(v.slug) ? v.slug : undefined;
  useEffect(() => {
    if (!slug || !onCheckAddress) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const answer = await onCheckAddress(slug);
        if (!cancelled) setResult({ slug, answer });
      } catch {
        if (!cancelled) setResult({ slug, answer: "failed" });
      }
    }, 200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [slug, onCheckAddress]);
  const status = !slug
    ? undefined
    : onCheckAddress
      ? result?.slug === slug
        ? result.answer
        : "checking"
      : props.unavailable?.includes(slug)
        ? "taken"
        : "free";
  const error = !validAddress(v.slug)
    ? s.invalid
    : status === "taken"
      ? words.work.access.finish.taken
      : status === "failed"
        ? s.checkFailed
        : undefined;
  const impact = `${s.affected}: ${num(members)} · ${s.projects}: ${num(projects)} · ${storage}`;
  return (
    <PreferencePanel
      mark={<Building />}
      changes={form.keys.map((k) => ({ name: setup.name, slug: s.address, language: s.language, logo: s.image })[k])}
      title={s.space}
      detail={words.work.access.guidance.workspace}
      right
      form={form}
      savedAt={props.savedAt}
      invalid={!!error || status === "checking" || !v.name.trim()}
      aside={
        <>
          <p className="text-xs text-ink-secondary">{s.sidebar}</p>
          <div className="flex items-center gap-3 rounded-xl border border-hairline bg-card p-3">
            <Avatar shape="square" src={src} name={v.name} />
            <span>
              <span className="text-heading font-medium">{v.name}</span>
              <span className="block text-xs text-ink-secondary">
                {num(members)} {words.work.money.billing.members}
              </span>
            </span>
          </div>
          <div className="space-y-2 rounded-xl border border-hairline bg-card p-3">
            <p className="text-xs text-ink-secondary">{s.invite}</p>
            {words.work.access.portal.invited(owner)} · {v.name}
            <code className="block text-xs">
              {host}/{v.slug}/join
            </code>
          </div>
          <div>
            {s.id}
            <div className="flex items-center gap-1">
              <code>{id}</code>
              <CopyGlyph label={s.id} value={id} />
            </div>
          </div>
        </>
      }
      footer={
        onDelete && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-heading font-medium">{s.delete}</p>
              <p className="mt-1 text-xs text-ink-secondary">{impact}</p>
            </div>
            <ConfirmButton
              danger
              variant="destructive"
              act={s.delete}
              title={`${s.delete} · ${props.value.name}?`}
              disabled={form.busy}
              description={impact}
              onConfirm={() => confirm(onDelete)}
            />
          </div>
        )
      }
    >
      <Picture square name={v.name} file={v.logo} change={(logo) => update({ logo })} />
      <Input
        label={setup.name}
        value={v.name}
        maxLength={80}
        error={v.name.trim() ? undefined : s.required}
        onValueChange={(name) => update({ name })}
      />
      <Input
        label={s.address}
        value={v.slug}
        hint={status === "checking" ? s.checking : `${host}/${v.slug} · ${words.work.access.guidance.address}`}
        suffix={status === "free" ? <Check className="text-success-text" aria-label={words.work.access.finish.free} /> : undefined}
        error={error}
        onValueChange={(slug) => {
          setResult(undefined);
          update({ slug });
        }}
      />
      <div className="space-y-1">
        <Select label={s.language} options={options(languages)} value={v.language} onValueChange={(language) => update({ language })} />
        <p className="text-xs text-ink-secondary">{words.work.access.guidance.language}</p>
      </div>
    </PreferencePanel>
  );
}
