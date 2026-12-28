import { Meter } from "@/house/figures/marks";
import { BlockHeader } from "@/house/layout/block-header";
import { StatusBadge } from "@/house/state/status-badge";
import { useState } from "react";
import { Select } from "@/house/controls/select";
import { Dialog } from "@/house/controls/dialog";
import { ConfirmButton, ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { GlyphButton } from "@/house/controls/glyph-button";
import { useAction, confirmAction } from "@/house/assistant/actions";
import { words } from "@/house/locale";
import { num, ago, dayMonth } from "@/house/format";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { Plus, Trash } from "@/house/icons";
import { toast } from "@/house/controls/toast";
import { TablePanel } from "./table-panel";
import type { ListAddress } from "./use-table-address";
import { RecordLink } from "@/lib/record-link";
import { canInvite } from "./people-model";
import { Person } from "./people-parts";
export interface WorkspaceMember {
  id: string;
  name?: string;
  email: string;
  role: string;
  locked?: boolean;
  me?: boolean;
  last?: string;
  active?: boolean;
  invite?: { by: string; at: string; expires: string };
}
export interface MembersTableProps {
  /** The name opens the member's page, independently of role and invite actions. */
  rowHref?: (member: WorkspaceMember) => string;
  /** Open the invitation editor on its own route. */
  onNew?: () => void;
  /** The page header names the list and holds Invite. */
  page?: boolean;
  /** Keep search, role tab (view) and page in the URL. */
  address?: ListAddress;
  members: readonly WorkspaceMember[];
  roles: readonly string[];
  seats: number;
  onInvite?: (email: string, role: string) => void | Promise<void>;
  onRole: (member: WorkspaceMember, role: string) => void | Promise<void>;
  onRemove: (member: WorkspaceMember) => void | Promise<void>;
  onResend: (member: WorkspaceMember) => void | Promise<void>;
}
export function MembersTable({
  page, rowHref, onNew, address,
  members,
  roles,
  seats,
  onInvite,
  onRole,
  onRemove,
  onResend,
}: MembersTableProps) {
  const w = words.work.people,
    [ownTab, pick] = useState(""),
    [ownQuery, search] = useState(""),
    tab = address ? address.viewId ?? "" : ownTab,
    query = address?.query ?? ownQuery,
    [inviting, invite] = useState(false),
    [removing, remove] = useState<string>(),
    [email, type] = useState(""),
    [role, choose] = useState(roles[0] ?? ""),
    { busy, run } = useAction();
  const options = roles.map((value) => ({ value, label: value }));
  const target = members.find(m => m.id === removing && !m.locked && !m.me);
  const free = seats - members.length,
    valid =
      canInvite(
        email,
        members.map((m) => m.email),
        free,
      ) && roles.includes(role);
  const matching = (key: string) =>
    members.filter(
      (m) =>
        !key || (key === "@pending" ? m.invite : !m.invite && m.role === key),
    );
  const last = (m: WorkspaceMember) =>
    m.invite
      ? `${w.expires} ${dayMonth(m.invite.expires)}`
      : m.last
        ? ago(m.last)
        : "—";
  const status = (m: WorkspaceMember) => (
    <StatusBadge
      progress={m.invite ? "none" : m.active ? "complete" : "partial"}
    >
      {m.invite ? w.invited : m.active ? w.active : w.inactive}
    </StatusBadge>
  );
  const change = (m: WorkspaceMember) =>
    m.locked || m.me ? (
      <StatusBadge>{m.role}</StatusBadge>
    ) : (
      <Select
        className="member-role max-w-36"
        size="sm"
        aria-label={`${w.role} · ${m.email}`}
        value={m.role}
        options={options}
        disabled={busy}
        onValueChange={(r) =>
          void run(
            () => onRole(m, r),
            w.saved,
            () => onRole(m, m.role),
          )
        }
      />
    );
  const actions = (m: WorkspaceMember) =>
    !m.locked &&
    !m.me && (
      <div className="flex flex-wrap items-center justify-end gap-1">
        {m.invite && (
          <ConfirmButton
            act={w.resend}
            title={`${w.resend} · ${m.email}`}
            variant="outline"
            onConfirm={() =>
              confirmAction(async () => {
                await onResend(m);
                toast.success(w.sent);
              })
            }
          />
        )}
        <GlyphButton
          variant="ghost"
          label={`${m.invite ? w.revoke : w.remove} · ${m.email}`}
          onClick={() => remove(m.id)}
        >
          <Trash />
        </GlyphButton>
      </div>
    );
  return (
    <div className="people-work @container w-full min-w-0 space-y-4 text-body text-ink">
      <header className="flex flex-wrap items-center gap-4">
        {!page && <BlockHeader className="grow" title={w.members} line={w.memberHelp} />}
        <div className="min-w-36 space-y-2 text-xs">
          {num(members.length)}/{num(seats)} {w.seats} ·{" "}
          {num(Math.max(0, free))} {w.free}
          <Meter className="h-1 w-full" value={members.length} max={seats} />
        </div>
        {!page && (onNew || onInvite) && <Button
          disabled={free <= 0 || !roles.length}
          leadingIcon={<Plus />}
          onClick={() => onNew ? onNew() : invite(true)}
        >
          {w.invite}
        </Button>}
      </header>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex grow basis-96 flex-wrap gap-1 rounded-xl bg-surface-sunken p-1">
          {["", ...roles, "@pending"].map((id) => {
            const n = matching(id).length;
            return (
              <button
                key={id}
                aria-pressed={tab === id}
                className="member-filter min-h-11 min-w-24 flex-1 space-y-2 rounded-lg px-3 py-2 hover:bg-fill-hover aria-pressed:bg-card"
                onClick={() => (address?.onViewChange ?? pick)(id)}
              >
                <span className="flex justify-between gap-1 text-xs">
                  {id === "@pending" ? w.invited : id || w.all}
                  <span className="text-sm font-medium tabular-nums text-ink">
                    {num(n)}
                  </span>
                </span>
                <Meter className="h-1 w-full" value={n} max={members.length} />
              </button>
            );
          })}
        </div>
        <div className="w-full @4xl:w-60">
          <Input
            type="search"
            aria-label={w.search}
            placeholder={w.search}
            value={query}
            onValueChange={address?.onQueryChange ?? search}
          />
        </div>
      </div>
      <TablePanel
        {...address}
        className="people-table"
        id="workspace-members"
        title={<span className="sr-only">{w.members}</span>}
        itemLabel={w.people}
        rows={matching(tab).filter((m) =>
          `${m.name ?? ""} ${m.email}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
        )}
        pageSize={15}
        getRowId={(m) => m.id}

        columns={[
          {
            id: "person",
            header: w.name,
            cell: (m) => {
              const person = (
                <Person
                  name={(m.name || m.email) + (m.me ? ` · ${w.you}` : "")}
                  detail={
                    m.invite
                      ? `${w.invited} ${dayMonth(m.invite.at)} · ${m.invite.by}`
                      : m.email
                  }
                />
              );
              return <div className="space-y-2">
                {rowHref ? <RecordLink to={rowHref(m)} className="block hover:underline">{person}</RecordLink> : person}
                <div className="flex flex-wrap items-center gap-1 text-xs @3xl:hidden">
                  {last(m)} · {status(m)}
                  {change(m)}
                  {actions(m)}
                </div>
              </div>;
            },
          },
          {
            id: "role",
            header: w.role,
            className: "max-@3xl:hidden",
            cell: change,
          },
          {
            id: "last",
            header: w.last,
            className: "max-@3xl:hidden",
            cell: (m) => (
              <span className="text-xs text-ink-secondary">{last(m)}</span>
            ),
          },
          {
            id: "status",
            header: w.status,
            className: "max-@3xl:hidden",
            cell: (m) => status(m),
          },
          {
            id: "actions",
            header: "",
            className: "max-@3xl:hidden",
            cell: actions,
          },
        ]}
      />
      {target && (
        <ConfirmDialog
          key={target.id}
          open
          danger
          onClose={() => remove(undefined)}
          act={target.invite ? w.revoke : w.remove}
          title={`${target.invite ? w.revoke : w.remove} · ${target.email}`}
          onConfirm={() => confirmAction(() => onRemove(target))}
        />
      )}
      {onInvite && !onNew && !page && <Dialog
        open={inviting}
        title={w.invite}
        onOpenChange={invite}
        footer={
          <ConfirmButton
            act={w.invite}
            title={`${w.invite} · ${email.trim()}`}
            description={role}
            disabled={!valid}
            onConfirm={() =>
              confirmAction(async () => {
                await onInvite(email.trim(), role);
                type("");
                invite(false);
                if (address) address.onViewChange("@pending");
                else {
                  search("");
                  pick("@pending");
                }
                toast.success(w.sent);
              })
            }
          />
        }
      >
        <div className="grid gap-3">
          <Input
            type="email"
            label={w.email}
            value={email}
            onValueChange={type}
          />
          <Select
            label={w.role}
            options={options}
            value={role}
            onValueChange={choose}
          />
          {email && !valid && (
            <p role="alert">{free > 0 ? w.invalid : w.full}</p>
          )}
        </div>
      </Dialog>}
    </div>
  );
}
