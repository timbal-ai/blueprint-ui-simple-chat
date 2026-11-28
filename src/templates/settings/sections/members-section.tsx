import { useState, type FormEvent } from "react";

import { DataTable, type DataTableColumn } from "@/blocks/data-table/data-table";
import { inviteMember, removeMember, saveError, setMemberRole, useMembers, type Member, type MemberRole } from "@/templates/settings/settings-api";
import { Avatar } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/ui/dialog";
import { DropdownMenuItem } from "@/ui/dropdown-menu";
import { Field } from "@/ui/field";
import { Plus } from "@/ui/icons";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { toast } from "@/ui/toast-store";

type AssignableRole = Exclude<MemberRole, "owner">;
const ROLE_LABEL: Record<MemberRole, string> = { owner: "Owner", admin: "Admin", member: "Member" };

/** Who is in the workspace: change a role in place, invite by email, remove with a confirmation. */
export function MembersSection() {
  const members = useMembers();
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState<Member | null>(null);

  const changeRole = (member: Member, role: AssignableRole) => {
    setMemberRole(member.id, role)
      .then(() => toast({ title: `${member.name || member.email} is now ${ROLE_LABEL[role].toLowerCase()}`, tone: "success" }))
      .catch((reason: unknown) => {
        console.error("[settings] could not change a role", reason);
        toast({ title: "Could not change the role", description: saveError(reason), tone: "error" });
      })
      .finally(members.refresh);
  };

  const columns: DataTableColumn<Member>[] = [
    {
      id: "member",
      header: "Member",
      sortValue: (member) => (member.name || member.email).toLowerCase(),
      cell: (member) => (
        <span className="flex min-w-0 items-center gap-2.5">
          <Avatar name={member.name || member.email} size="xs" />
          <span className="min-w-0">
            <span className="block truncate text-ink">{member.name || member.email}</span>
            {member.name ? <span className="block truncate text-xs text-ink-tertiary">{member.email}</span> : null}
          </span>
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      hideBelow: "sm",
      cell: (member) => (member.status === "invited" ? <Badge tone="warning">Invited</Badge> : <Badge tone="success">Active</Badge>),
    },
    {
      id: "role",
      header: "Role",
      className: "w-36",
      cell: (member) =>
        member.role === "owner" ? (
          <span className="text-ink-secondary">Owner</span>
        ) : (
          <Select value={member.role} onValueChange={(role) => changeRole(member, role as AssignableRole)}>
            <SelectTrigger size="sm" aria-label={`Role of ${member.name || member.email}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="member">Member</SelectItem>
            </SelectContent>
          </Select>
        ),
    },
  ];

  return (
    <>
      <DataTable
        label="Members"
        columns={columns}
        rows={members.data ?? []}
        getRowId={(member) => member.id}
        density="compact"
        loading={members.isLoading}
        error={members.blockError}
        empty={{ title: "Nobody here yet", description: "Invite the people you work with." }}
        toolbar={
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium text-ink">Members</h2>
            <Button size="sm" onClick={() => setInviting(true)}>
              <Plus />
              Invite
            </Button>
          </div>
        }
        rowActions={(member) =>
          member.role === "owner" ? (
            <DropdownMenuItem disabled>The owner cannot be removed</DropdownMenuItem>
          ) : (
            <DropdownMenuItem variant="danger" onSelect={() => setRemoving(member)}>
              {member.status === "invited" ? "Cancel invitation" : "Remove from workspace"}
            </DropdownMenuItem>
          )
        }
      />
      <InviteDialog open={inviting} onOpenChange={setInviting} onInvited={members.refresh} />
      <RemoveDialog member={removing} onClose={() => setRemoving(null)} onRemoved={members.refresh} />
    </>
  );
}

function InviteDialog({ open, onOpenChange, onInvited }: { open: boolean; onOpenChange: (open: boolean) => void; onInvited: () => void }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AssignableRole>("member");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    setSending(true);
    setError(null);
    inviteMember(email.trim(), role)
      .then((member) => {
        toast({ title: `Invitation sent to ${member.email}`, tone: "success" });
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
    <Dialog open={open} onOpenChange={change}>
      <DialogContent
        size="sm"
        title="Invite to the workspace"
        description="They get an email with a link to join."
        footer={
          <>
            <DialogClose asChild>
              <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <Button type="submit" form="invite-member" variant="primary" disabled={sending} aria-busy={sending}>
              Send invitation
            </Button>
          </>
        }
      >
        <form id="invite-member" onSubmit={submit} className="flex flex-col gap-4 pb-1">
          <Field label="Email" error={error ?? undefined}>
            <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@company.com" required autoFocus />
          </Field>
          <Field label="Role">
            <Select value={role} onValueChange={(value) => setRole(value as AssignableRole)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="member">Member</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RemoveDialog({ member, onClose, onRemoved }: { member: Member | null; onClose: () => void; onRemoved: () => void }) {
  const [removing, setRemoving] = useState(false);
  const who = member ? member.name || member.email : "";

  const confirm = () => {
    if (!member) return;
    setRemoving(true);
    removeMember(member.id)
      .then(() => {
        toast({ title: `${who} was removed` });
        onRemoved();
        onClose();
      })
      .catch((reason: unknown) => {
        console.error("[settings] could not remove a member", reason);
        toast({ title: "Could not remove", description: saveError(reason), tone: "error" });
      })
      .finally(() => setRemoving(false));
  };

  return (
    <Dialog open={member !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        size="sm"
        title={member?.status === "invited" ? "Cancel this invitation?" : `Remove ${who}?`}
        description={member?.status === "invited" ? `${who} will no longer be able to join with the link they received.` : "They lose access to this workspace at once. You can invite them again later."}
        footer={
          <>
            <DialogClose asChild>
              <Button variant="ghost">Keep</Button>
            </DialogClose>
            <Button variant="danger" disabled={removing} aria-busy={removing} onClick={confirm}>
              {member?.status === "invited" ? "Cancel invitation" : "Remove"}
            </Button>
          </>
        }
      />
    </Dialog>
  );
}
