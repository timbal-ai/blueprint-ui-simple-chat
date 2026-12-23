import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { Avatar } from "@/stacks/ui/avatar";
import { Input } from "@/stacks/ui/input";
import { useFileAction, type FilePiece, type Write } from "./actions";
import { Workspace } from "./workspace";

type Role = "view" | "edit";
export interface FileMember { name: string; email: string; role: Role | "owner" }
export interface ShareFileProps extends FilePiece {
  members: readonly FileMember[];
  publicView: boolean;
  onInvite: Write<{ email: string; role: Role }>;
  onAccess: Write<boolean>;
}

export function ShareFile({ members, publicView, onInvite, onAccess, ...props }: ShareFileProps) {
  const { common, share: say } = words.work.files;
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("view");
  const [open, setOpen] = useState(publicView);
  const { busy, run } = useFileAction();
  const address = email.trim();
  const duplicate = members.some(member => member.email.toLowerCase() === address.toLowerCase());
  return (
    <Workspace {...props} busy={busy}>
      <div className="grid grid-cols-1 items-start gap-3 @md:grid-cols-3">
        <div className="@md:col-span-2">
          <Input type="email" label={say.email} autoComplete="off" value={email} onValueChange={setEmail} error={duplicate ? say.duplicate : undefined} />
        </div>
        <Select label={say.role} value={role} disabled={busy} options={[{value:"view",label:say.view},{value:"edit",label:say.edit}]}
          onValueChange={value => setRole(value === "edit" ? "edit" : "view")} />
      </div>
      <div className="flex justify-end">
        <ConfirmButton title={say.ask} description={`${address} · ${say[role]}`} act={say.invite} disabled={duplicate || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)}
          onConfirm={() => run(async () => { await onInvite({email:address, role}); setEmail(""); setRole("view"); toast.success(common.saved); }, true)} />
      </div>
      <ul className="divide-y divide-hairline">
        {members.map(member => (
          <li className="flex items-center gap-3 py-3" key={member.email}>
            <Avatar name={member.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p>{member.name}</p>
              {member.name !== member.email && <p className="text-xs text-ink-secondary">{member.email}</p>}
            </div>
            <span className="text-xs text-ink-secondary">{say[member.role]}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-end gap-3 border-t border-hairline pt-3">
        <div className="min-w-48 flex-1">
          <Select label={say.access} disabled={busy} value={open ? "public" : "private"} options={[{value:"private",label:say.private},{value:"public",label:say.public}]}
            onValueChange={value => setOpen(value === "public")} />
        </div>
        {open !== publicView && <ConfirmButton act={common.save} title={open ? say.open : say.private}
          onConfirm={() => run(async () => { await onAccess(open); toast.success(say.changed); }, true)} />}
      </div>
    </Workspace>
  );
}
