import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { inviteMember, removeMember, saveError, setMemberRole, useMembers, type Member, type MemberRole } from "@/domain/settings";
import { SettingsError } from "@/pages/settings/settings-parts";
import { Avatar } from "@/stacks/ui/avatar";
import { Badge } from "@/stacks/ui/badge";
import { Button } from "@/stacks/ui/button";
import { DataTable, type DataTableColumn } from "@/house/controls/data-table";
import { Dialog } from "@/house/controls/dialog";
import { EmptyState } from "@/stacks/ui/empty-state";
import { IconButton } from "@/stacks/ui/icon-button";
import { Input } from "@/stacks/ui/input";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Select } from "@/house/controls/select";
import { SettingsGroup } from "@/house/controls/settings-row";
import { SkeletonLayout } from "@/stacks/ui/skeleton";
import { toast } from "@/house/controls/toast";
import { Plus, Trash } from "@/house/icons";
import { ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { words } from "@/house/locale";

const say = words.settings.members;

type AssignableRole = Exclude<MemberRole, "owner">;
const ROLE_LABEL: Record<MemberRole, string> = say.roles;
const ROLES: { value: AssignableRole; label: string }[] = [
  { value: "admin", label: ROLE_LABEL.admin },
  { value: "member", label: ROLE_LABEL.member },
];
const INVITE_ROLES = [...ROLES].reverse();

/** Who is in the workspace: change a role in place, invite by email, remove after asking. */
export function MembersSection() {
  const members = useMembers();
  const [inviting, setInviting] = useState(false);
  // Keep the member in the dialog through its exit.
  const [removal, setRemoval] = useState<{ member: Member; open: boolean } | null>(null);

  const changeRole = (member: Member, role: AssignableRole) => {
    setMemberRole(member.id, role)
      .then(() => toast.success(say.nowRole(member.name || member.email, ROLE_LABEL[role])))
      .catch((reason: unknown) => {
        console.error("[settings] could not change a role", reason);
        toast.error(say.roleFailed, { description: saveError(reason), layout: "detailed" });
      })
      .finally(members.refresh);
  };

  if (members.error || !members.data) {
    return (
      <SettingsGroup title={say.title} className="max-w-none!">
        {members.error ? (
          <SettingsError title={say.loadFailed} error={members.error} onRetry={members.refresh} />
        ) : (
          <SkeletonLayout layout="list" rows={4} className="px-5 py-1" />
        )}
      </SettingsGroup>
    );
  }

  const columns: DataTableColumn<Member>[] = [
    {
      id: "member",
      header: say.member,
      className: "w-full @max-lg:pr-1",
      sortValue: (member) => (member.name || member.email).toLowerCase(),
      cell: (member) => (
        // No width of its own, so a long name wraps in the column instead of widening the table.
        <span className="flex w-0 min-w-full items-center gap-2 py-2 @lg:gap-3">
          {/* A size is a prop, not a class: the small face is the phone's. */}
          <Avatar name={member.name || member.email} size="xs" className="@lg:hidden" />
          <Avatar name={member.name || member.email} size="sm" className="@max-lg:hidden" />
          <span className="min-w-0">
            <span className="block text-sm whitespace-normal text-ink wrap-anywhere">{member.name || <Email address={member.email} />}</span>
            {member.name ? (
              <span className="block text-xs whitespace-normal text-ink-tertiary wrap-anywhere">
                <Email address={member.email} />
              </span>
            ) : null}
            {member.status === "invited" ? (
              <span className="mt-1 block @lg:hidden">
                <Badge tone="warning" size="sm">
                  {say.invited}
                </Badge>
              </span>
            ) : null}
          </span>
        </span>
      ),
    },
    {
      id: "status",
      header: say.status,
      className: "@max-lg:hidden",
      cell: (member) => (member.status === "invited" ? <Badge tone="warning">{say.invited}</Badge> : <Badge tone="success">{say.active}</Badge>),
    },
    {
      id: "role",
      header: say.role,
      className: "@max-lg:px-0",
      cell: (member) =>
        member.role === "owner" ? (
          <span className="text-sm text-ink-secondary">{ROLE_LABEL.owner}</span>
        ) : (
          <Select
            size="sm"
            aria-label={say.roleOf(member.name || member.email)}
            options={ROLES}
            value={member.role}
            onValueChange={(role) => changeRole(member, role as AssignableRole)}
            className="max-w-24 @lg:w-28 @lg:max-w-none"
          />
        ),
    },
  ];

  return (
    <div className="@container min-w-0">
      <DataTable
        label={say.title}
        itemLabel={say.noun(members.data.length)}
        columns={columns}
        rows={members.data}
        getRowId={(member) => member.id}
        toolbar={
          <>
            <h2 className="text-sm font-medium text-ink">{say.title}</h2>
            <Button variant="secondary" size="sm" leadingIcon={<Plus />} className="ml-auto" onClick={() => setInviting(true)}>
              {say.invite}
            </Button>
          </>
        }
        rowActions={(member) =>
          member.role === "owner" ? null : (
            <IconButton
              variant="ghost"
              size="sm"
              aria-label={member.status === "invited" ? say.cancelInvitationTo(member.email) : say.removeFrom(member.name || member.email)}
              onClick={() => setRemoval({ member, open: true })}
            >
              <Trash />
            </IconButton>
          )
        }
        empty={<EmptyState size="sm" title={say.emptyTitle} description={say.emptyHint} className="mx-auto" />}
      />
      <InviteDialog open={inviting} onOpenChange={setInviting} onInvited={members.refresh} />
      {removal ? (
        <RemoveDialog key={removal.member.id} {...removal} onClose={() => setRemoval({ ...removal, open: false })} onRemoved={members.refresh} />
      ) : null}
    </div>
  );
}

/** An address that, when it has to wrap, breaks after the @ rather than wherever the line ends. */
function Email({ address }: { address: string }) {
  const at = address.indexOf("@") + 1;
  return (
    <>
      {address.slice(0, at)}
      <wbr />
      {address.slice(at)}
    </>
  );
}

function InviteDialog({ open, onOpenChange, onInvited }: { open: boolean; onOpenChange: (open: boolean) => void; onInvited: () => void }) {
  const roleLabel = useId();
  const emailField = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AssignableRole>("member");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The dialog opens with the focus on its own panel: put it in the one field it is for.
  useEffect(() => {
    if (open) emailField.current?.focus();
  }, [open]);

  const change = (next: boolean) => {
    if (!next) {
      setEmail("");
      setRole("member");
      setError(null);
    }
    onOpenChange(next);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);
    inviteMember(email.trim(), role)
      .then((member) => {
        toast.success(say.sent(member.email));
        onInvited();
        change(false);
      })
      .catch((reason: unknown) => {
        console.error("[settings] could not invite", reason);
        setError(saveError(reason));
      })
      .finally(() => setSending(false));
  };

  return (
    <Dialog
      open={open}
      onOpenChange={change}
      size="sm"
      icon={null}
      title={say.inviteTitle}
      description={say.inviteHint}
      footer={
        <>
          <Button variant="secondary" onClick={() => change(false)}>
            {say.cancel}
          </Button>
          <Button type="submit" form="invite-member" loading={sending}>
            {say.send}
          </Button>
        </>
      }
    >
      <form id="invite-member" onSubmit={submit} className="flex flex-col gap-4">
        <Input ref={emailField} label={say.email} type="email" value={email} onValueChange={setEmail} placeholder={say.emailExample} required error={error ?? undefined} />
        <div className="flex flex-col gap-1.5">
          <span id={roleLabel} className="text-sm font-medium text-ink">
            {say.role}
          </span>
          <SegmentedControl layout="stretch" options={INVITE_ROLES} value={role} onValueChange={(value) => setRole(value as AssignableRole)} aria-labelledby={roleLabel} />
        </div>
      </form>
    </Dialog>
  );
}

function RemoveDialog({ member, open, onClose, onRemoved }: { member: Member; open: boolean; onClose: () => void; onRemoved: () => void }) {
  const [failure, setFailure] = useState<string>();
  const who = member.name || member.email;
  const invited = member.status === "invited";

  // Resolves only once the member is gone: a refusal keeps the dialog open with the server's words.
  const remove = async () => {
    setFailure(undefined);
    try {
      await removeMember(member.id);
    } catch (reason) {
      console.error("[settings] could not remove a member", reason);
      setFailure(saveError(reason));
      throw reason;
    }
    toast(say.removed(who));
    onRemoved();
  };

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      act={invited ? say.withdraw : say.remove}
      title={invited ? say.cancelTitle : say.removeTitle(who)}
      description={invited ? say.cancelHint(who) : say.removeHint}
      danger
      error={failure}
      onConfirm={remove}
    />
  );
}
