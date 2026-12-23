import { BlockHeader } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";
import { MoreHorizontal, CopySheets } from "@/house/icons";
import { useState } from "react";
import { ConfirmButton, ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { save } from "@/house/confirm/save";
import { DropdownMenu } from "@/house/controls/dropdown-menu";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { StatusBadge } from "@/house/state/status-badge";
import { daysBetween, dayMonth, num, today } from "@/house/format";
import { words } from "@/house/locale";
import { ChipInput } from "@/stacks/ui/chip-input";
import { Avatar } from "@/stacks/ui/avatar";

import { recipients, useAction } from "./model";
import { Distribution, People } from "./start-layout";

export type Invitation = { email: string; name?: string; role: string; sent: string; expires: string };
export interface InviteTeamProps {
  team: string;
  description: string;
  link: string;
  capacity: number;
  initial?: string[];
  members: { name: string; email: string }[];
  pending: Invitation[];
  roles: { value: string; label: string; free?: boolean }[];
  onSend: (emails: string[], role: string) => void | Promise<void>;
  onRole: (email: string, role: string) => void | Promise<void>;
  onWithdraw: (email: string) => void | Promise<void>;
}
export function InviteTeam({
  team,
  description,
  link,
  capacity,
  initial,
  members,
  pending,
  roles,
  onSend,
  onRole,
  onWithdraw,
}: InviteTeamProps) {
  const { start: t, setup: s } = words.work.access;
  const [chips, setChips] = useState(initial ?? []);
  const [role, choose] = useState(roles[0]?.value ?? "");
  const [request, setRequest] = useState<{ row: Invitation; withdraw: boolean }>();
  const { busy, run, confirm } = useAction();
  const emails = recipients(chips.join(","));
  const taken = [...members, ...pending].map((x) => x.email.toLowerCase());
  const free = (key: string) => roles.some((x) => x.value === key && x.free);
  const reserved = pending.filter((x) => x.expires >= today() && !free(x.role)).length;
  const batch = free(role) ? 0 : (emails?.length ?? 0);
  const used = members.length + reserved + batch;
  const error = !emails
    ? s.invalid
    : emails.some((e) => taken.includes(e))
      ? t.duplicate
      : used > capacity && batch
        ? t.limit
        : undefined;
  return (
    <section className="grid min-w-0 gap-4 rounded-(--r-card) bg-card p-5 text-body wrap-anywhere shadow-(--shadow-surface) max-sm:[&_button:not([role])]:min-h-11!">
      <div className="flex flex-wrap justify-between gap-3">
        <BlockHeader title={s.invite} line={description} />
        <div className="flex items-center gap-2">
          <People names={members.map((x) => x.name)} />
          {num(members.length)} {t.members}
        </div>
      </div>
      <ChipInput disabled={busy} label={t.batch} hint={t.note} error={error} value={chips} onValueChange={setChips} />
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-40">
          <Select aria-label={t.role} value={role} options={roles} onValueChange={choose} />
        </div>
        <span className="mr-auto text-xs text-ink-secondary">{free(role) ? t.guest : t.seat}</span>
        <ConfirmButton
          act={`${t.send} · ${num(emails?.length ?? 0)}`}
          title={`${t.send}?`}
          description={`${role} · ${emails?.join(", ")}`}
          disabled={!role || !!error || !emails?.length || busy}
          onConfirm={() =>
            confirm(async () => {
              await onSend(emails!, role);
              setChips([]);
            })
          }
        />
      </div>
      <div className="grid gap-2">
        <div className="flex justify-between">
          {team} · {t.seats}
          <span>
            {num(used)} / {num(capacity)}
          </span>
        </div>
        <Distribution values={[members.length, reserved, batch]} total={capacity} />
        <p className="text-xs text-ink-secondary">
          {t.members} {num(members.length)} · {t.pending} {num(reserved)} · {t.batch} {num(batch)} · {t.available}{" "}
          {num(Math.max(0, capacity - used))} · {t.guest} {num(pending.filter((x) => free(x.role)).length)}
        </p>
      </div>
      <div className="border-y border-hairline py-3">
        <p className="mb-2 text-heading font-medium">
          {t.pending} · {num(pending.length)}
        </p>
        {pending.map((row) => (
          <div key={row.email} className="flex flex-wrap items-center gap-2 py-2">
            <Avatar name={row.name ?? row.email} size="sm" />
            <div className="mr-auto min-w-0 max-sm:w-4/5">
              <span className="text-sm font-medium text-ink">{row.name}</span> <span className="text-ink-secondary">{row.email}</span>
              <div className="text-xs text-ink-secondary">
                {t.sent} {dayMonth(row.sent)} ·{" "}
                {row.expires < today() ? (
                  <StatusBadge tone="warning">
                    {words.work.access.finish.expired} · {dayMonth(row.expires)}
                  </StatusBadge>
                ) : (
                  words.work.access.finish.expires(num(daysBetween(today(), row.expires)))
                )}
              </div>
            </div>
            <div className="w-36">
              <Select
                aria-label={`${t.role} · ${row.email}`}
                value={row.role}
                options={roles.map((x) => ({ ...x, disabled: free(row.role) && !x.free && members.length + reserved >= capacity }))}
                onValueChange={(next) =>
                  void save({
                    send: async () => onRole(row.email, next),
                    undo: async () => onRole(row.email, row.role),
                    done: words.work.access.common.saved,
                  })
                }
              />
            </div>
            <DropdownMenu
              align="end"
              trigger={<MoreHorizontal />}
              glyphLabel={`${words.table.actions} · ${row.email}`}
              groups={[
                {
                  items: [t.resend, t.cancel].map((label, i) => ({
                    id: label,
                    disabled: !i && row.expires < today() && !free(row.role) && members.length + reserved >= capacity,
                    label,
                    onSelect: () => setRequest({ row, withdraw: !!i }),
                  })),
                },
              ]}
            />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>{link}</span>
        <GlyphButton
          label={t.copy}
          onClick={() =>
            void run(async () => {
              await navigator.clipboard.writeText(link);
              toast.success(t.copied);
            })
          }
        >
          <CopySheets />
        </GlyphButton>
      </div>
      <ConfirmDialog
        open={!!request}
        onClose={() => setRequest(undefined)}
        title={request?.row.email ?? team}
        act={request?.withdraw ? t.cancel : t.resend}
        onConfirm={() =>
          confirm(async () => {
            if (!request) return;
            const { row, withdraw } = request;
            await (withdraw ? onWithdraw(row.email) : onSend([row.email], row.role));
            setRequest(undefined);
          })
        }
      />
    </section>
  );
}
