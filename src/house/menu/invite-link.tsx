import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { Select, type SelectOption } from "@/house/controls/select";
import { dayMonthYear } from "@/house/format";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { attempt, type Act } from "./moving";
import { ResultButton } from "./result-button";

export interface InviteLinkProps {
  label: string;
  href: string;
  role: string;
  roles: readonly SelectOption[];
  expiry: string;
  periods: readonly SelectOption[];
  expiresOn?: string;
  onChange: (settings: { role: string; expiry: string }) => void | Promise<void>;
  onReset: Act;
}

export function InviteLink({ label, href, role, roles, expiry, periods, expiresOn, onChange, onReset }: InviteLinkProps) {
  const say = words.parts.moving.invite;
  const [busy, setBusy] = useState(false);
  const link = safeHref(href);
  async function update(settings: { role: string; expiry: string }) {
    setBusy(true);
    await attempt(() => onChange(settings));
    setBusy(false);
  }
  return <section className="launch-surface space-y-4 text-body" aria-label={label}>
    <h2 className="text-heading font-medium">{label}</h2>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Select label={say.role} options={roles} value={role} disabled={busy} onValueChange={next => void update({ role: next, expiry })} />
      <Select label={say.expiry} options={periods} value={expiry} disabled={busy} onValueChange={next => void update({ role, expiry: next })} />
    </div>
    <div className="flex items-center gap-2">
      <div aria-live="polite" className="min-w-0 flex-1 rounded-xl border border-hairline p-2 text-xs select-all wrap-anywhere">
        {link ? <a key={link} className="launch-change" href={safeHref(href) ?? undefined}>{link}</a> : say.invalid}
      </div>
      {link && <ResultButton key={link} label={say.copy} working={say.copy} done={say.copied} disabled={busy}
        onRun={() => navigator.clipboard.writeText(link)} />}
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2">
      {expiresOn && <span className="text-xs text-ink-secondary">{say.until(dayMonthYear(expiresOn))}</span>}
      <ConfirmButton variant="secondary" title={say.question} description={say.detail} act={say.reset} disabled={busy} onConfirm={onReset} />
    </div>
  </section>;
}
