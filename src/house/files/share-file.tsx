import { GlyphButton } from "@/house/controls/glyph-button";
import { BlockHeader } from "@/house/layout/block-header";
import { useState, type ReactNode } from "react";
import { safeHref } from "@/lib/safe-url";
import { num } from "@/house/format";
import { Copy, X, FileText } from "@/house/icons";
import { Checkbox } from "@/stacks/ui/checkbox";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { Avatar } from "@/stacks/ui/avatar";
import { Input } from "@/stacks/ui/input";
import { toggle } from "./document-model";
import { withUndo, useFileAction, type FilePiece, type Write } from "./actions";
import { Workspace } from "./workspace";

type Role = "view" | "edit";
export type ShareRole = Role | "comment";
export interface FilePerson {
  name: string;
  email: string;
  team?: string;
}
export interface FileMember extends FilePerson {
  role: ShareRole | "owner";
}
export interface LinkPolicy {
  scope: "private" | "team" | "public";
  role: ShareRole;
}
export interface SharingOptions {
  people: readonly FilePerson[];
  link: string;
  policy: LinkPolicy;
  teamSize: number;
  preview: (member: FileMember) => ReactNode;
  activity: readonly { name: string; event: string; time: string }[];
  onGrant: Write<{ people: FilePerson[]; role: ShareRole; notify: boolean }>;
  onMember: Write<{ person: FilePerson; role: ShareRole | "remove" }>;
  onPolicy: Write<LinkPolicy>;
}
export interface ShareFileProps extends FilePiece {
  members: readonly FileMember[];
  publicView: boolean;
  sharing?: SharingOptions;
  onInvite: Write<{ email: string; role: Role }>;
  onAccess: Write<boolean>;
}

export function ShareFile(props: ShareFileProps) {
  return props.sharing ? <SharingDesk {...props} sharing={props.sharing} /> : <BasicShare {...props} />;
}

function BasicShare({ members, publicView, onInvite, onAccess, ...props }: ShareFileProps) {
  const { common, share: say } = words.work.files;
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("view");
  const [open, setOpen] = useState(publicView);
  const { busy, run } = useFileAction();
  const address = email.trim();
  const duplicate = members.some((member) => member.email.toLowerCase() === address.toLowerCase());
  return (
    <Workspace {...props} busy={busy}>
      <div className="grid grid-cols-1 items-start gap-3 @md:grid-cols-3">
        <div className="@md:col-span-2">
          <Input
            type="email"
            label={say.email}
            autoComplete="off"
            value={email}
            onValueChange={setEmail}
            error={duplicate ? say.duplicate : undefined}
          />
        </div>
        <Select
          label={say.role}
          value={role}
          disabled={busy}
          options={[
            { value: "view", label: say.view },
            { value: "edit", label: say.edit },
          ]}
          onValueChange={(value) => setRole(value === "edit" ? "edit" : "view")}
        />
      </div>
      <div className="flex justify-end">
        <ConfirmButton
          title={say.ask}
          description={`${address} · ${say[role]}`}
          act={say.invite}
          disabled={duplicate || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)}
          onConfirm={() =>
            run(async () => {
              await onInvite({ email: address, role });
              setEmail("");
              setRole("view");
              toast.success(common.saved);
            }, true)
          }
        />
      </div>
      <ul className="divide-y divide-hairline">
        {members.map((member) => (
          <li className="flex items-center gap-3 py-3" key={member.email}>
            <Avatar name={member.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p>
                <span className="text-sm font-medium text-ink">{member.name}</span>
              </p>
              {member.name !== member.email && <p className="text-xs text-ink-secondary">{member.email}</p>}
            </div>
            <span className="text-xs text-ink-secondary">{say[member.role]}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-end gap-3 border-t border-hairline pt-3">
        <div className="min-w-48 flex-1">
          <Select
            label={say.access}
            disabled={busy}
            value={open ? "public" : "private"}
            options={[
              { value: "private", label: say.private },
              { value: "public", label: say.public },
            ]}
            onValueChange={(value) => setOpen(value === "public")}
          />
        </div>
        {open !== publicView && (
          <ConfirmButton
            act={common.save}
            title={open ? say.open : say.private}
            onConfirm={() =>
              run(async () => {
                await onAccess(open);
                toast.success(say.changed);
              }, true)
            }
          />
        )}
      </div>
    </Workspace>
  );
}

const say = words.work.files.share;
const roles = (["view", "comment", "edit"] as const).map((value) => ({ value, label: say[value] }));
const scopes = (["private", "team", "public"] as const).map((value) => ({ value, label: say[value] }));
const panel = "min-w-0 rounded-(--r-card) bg-card p-4 shadow-(--shadow-surface)";

function SharingDesk({ members, label, subtitle, sharing, className }: ShareFileProps & { sharing: SharingOptions }) {
  const { people, policy, teamSize, link, activity, onGrant, onMember, onPolicy } = sharing;
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<FilePerson[]>([]);
  const [role, setRole] = useState<ShareRole>("comment");
  const [notify, setNotify] = useState(true);
  const [viewer, setViewer] = useState(members.find((member) => member.role === "comment")?.email);
  const [draft, setDraft] = useState(policy);
  const { busy, run, copy } = useFileAction();
  const key = query.trim().toLowerCase();
  const directory = [...members, ...people.filter((person) => !members.some((member) => member.email === person.email))];
  const selected = directory.find((person) => person.email === viewer) ?? directory[0];
  const direct = members.find((person) => person.email === selected?.email);
  const access =
    direct?.role === "owner" || policy.scope === "private"
      ? direct?.role
      : roles[
          Math.max(
            roles.findIndex((item) => item.value === direct?.role),
            roles.findIndex((item) => item.value === policy.role),
          )
        ].value;
  const recipients = people.filter(
    (person) =>
      !members.some((member) => member.email === person.email) &&
      `${person.name} ${person.email} ${person.team}`.toLowerCase().includes(key),
  );
  const duplicate = members.some((member) => member.email.toLowerCase() === key);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(key);
  if (validEmail && !duplicate && !recipients.some((person) => person.email.toLowerCase() === key))
    recipients.push({ name: key, email: key });
  const url = safeHref(link);
  const count = policy.scope === "team" ? Math.max(members.length, teamSize) : members.length;
  return (
    <section
      aria-label={label}
      className={`@container file-workspace w-full min-w-0 text-body text-ink wrap-anywhere ${className ?? ""}`}
    >
      <div className="grid items-start gap-4 @5xl:grid-cols-3">
        <aside className={`${panel} space-y-4 @5xl:self-stretch`}>
          <BlockHeader title={label} mark={<FileText />} line={subtitle} />
          {selected && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-ink-secondary">{say.preview}</span>
              <div className="min-w-0 flex-1">
                <Select
                  size="sm"
                  aria-label={say.preview}
                  value={selected.email}
                  options={directory.map((person) => ({ value: person.email, label: person.name }))}
                  onValueChange={setViewer}
                />
              </div>
            </div>
          )}
          {selected && access ? (
            <>
              <p className="flex items-center gap-2 border-y border-hairline py-3 text-xs">
                <Avatar name={selected.name} size="xs" />
                <span className="text-sm font-medium text-ink">{selected.name}</span> · {say[access]}
              </p>
              {sharing.preview({ ...selected, role: access })}
            </>
          ) : (
            <p>{say.blocked}</p>
          )}
        </aside>
        <div className="min-w-0 space-y-4 @5xl:col-span-2">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-heading font-medium">
                {say.accessList} · {label}
              </h3>
              <p className="mt-1 text-xs text-ink-secondary">
                {say[policy.scope]}
                {policy.scope !== "public" && ` · ${num(count)}`}
              </p>
            </div>
            {url && (
              <GlyphButton label={say.copy} variant="outline" onClick={() => copy(new URL(url, location.href).href)}>
                <Copy />
              </GlyphButton>
            )}
          </header>
          <div className="grid items-start gap-4 @3xl:grid-cols-2">
            <div className="min-w-0 space-y-3">
              <div className={`${panel} space-y-3`}>
                <h4 className="flex justify-between text-heading font-medium">
                  {say.directory}
                  <span className="text-xs text-ink-secondary">{num(picked.length)}</span>
                </h4>
                <div className="flex flex-wrap gap-1 text-xs text-ink-secondary">
                  {!picked.length && say.choose}
                  {picked.map((person) => (
                    <span
                      key={person.email}
                      className="inline-flex items-center gap-1 rounded-full bg-surface-sunken pl-3 text-body text-ink"
                    >
                      <span className="text-sm font-medium text-ink">{person.name}</span>
                      <GlyphButton
                        variant="ghost"
                        size="xs"
                        label={`${words.work.files.common.remove} ${person.name}`}
                        onClick={() => setPicked(picked.filter((item) => item !== person))}
                      >
                        <X />
                      </GlyphButton>
                    </span>
                  ))}
                </div>
                <Input
                  clearable
                  aria-label={say.search}
                  placeholder={say.search}
                  value={query}
                  onValueChange={setQuery}
                  error={duplicate ? say.duplicate : undefined}
                />
                <div className="max-h-84 overflow-y-auto">
                  {recipients.map((person) => {
                    const current = picked.find((item) => item.email === person.email);
                    return (
                      <Checkbox
                        key={person.email}
                        checked={!!current}
                        className="min-h-14 w-full flex-row-reverse items-center! justify-between rounded-xl p-2 hover:bg-fill-hover"
                        onCheckedChange={() => {
                          setPicked(toggle(picked, current ?? person));
                          setQuery("");
                        }}
                        label={
                          <span className="flex items-center gap-2">
                            <Avatar size="sm" name={person.name} />
                            <span>
                              <span className="text-sm font-medium text-ink">{person.name}</span>
                              <span className="block text-xs text-ink-secondary">{person.team ?? person.email}</span>
                            </span>
                          </span>
                        }
                      />
                    );
                  })}
                  {!recipients.length && !duplicate && (
                    <p className="py-5 text-center text-ink-secondary">{words.work.files.common.empty}</p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="min-w-32 flex-1">
                  <Select
                    aria-label={say.role}
                    value={role}
                    options={roles}
                    onValueChange={(value) => setRole(value as ShareRole)}
                  />
                </div>
                <ConfirmButton
                  act={say.invite}
                  title={say.ask}
                  label={`${say.invite} · ${num(picked.length)}`}
                  disabled={!picked.length || busy}
                  description={`${picked.map((person) => person.email).join(", ")} · ${say[role]}${notify ? ` · ${say.send}` : ""}`}
                  onConfirm={() =>
                    run(async () => {
                      await onGrant({ people: picked, role, notify });
                      setPicked([]);
                      toast.success(say.changed);
                    }, true)
                  }
                />
              </div>
              <Checkbox
                checked={notify}
                onCheckedChange={setNotify}
                label={say.send}
                description={say.sendHint}
                className="min-h-11"
              />
            </div>
            <div className="min-w-0 space-y-3">
              <div className={panel}>
                <p className="mb-2 flex justify-between text-heading font-medium">
                  {say.accessList}
                  <span className="text-xs text-ink-secondary">{num(count)}</span>
                </p>
                {members.map((member) => {
                  const before = member.role;
                  return (
                    <div key={member.email} className="flex flex-wrap items-center gap-2 py-2">
                      <Avatar size="xs" name={member.name} />
                      <div className="min-w-24 flex-1 text-xs">
                        <span className="text-sm font-medium text-ink">{member.name}</span>
                        <span className="block text-ink-secondary">{member.email}</span>
                      </div>
                      {before === "owner" ? (
                        <span className="text-xs text-ink-secondary">{say.owner}</span>
                      ) : (
                        <div className="ml-auto w-32">
                          <Select
                            size="sm"
                            aria-label={`${say.role} · ${member.name}`}
                            disabled={busy}
                            value={before}
                            options={[...roles, { value: "remove", label: say.revoke }]}
                            onValueChange={(value) =>
                              run(async () => {
                                await onMember({ person: member, role: value as ShareRole | "remove" });
                                withUndo(say.changed, () => run(() => onMember({ person: member, role: before })));
                              })
                            }
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
                {policy.scope !== "private" && (
                  <p className="mt-2 flex justify-between border-t border-hairline pt-3 text-xs">
                    {say[policy.scope]}
                    <span>{say[policy.role]}</span>
                  </p>
                )}
              </div>
              <div className={`${panel} space-y-3`}>
                <Select
                  label={say.access}
                  value={draft.scope}
                  options={scopes}
                  onValueChange={(value) => setDraft({ ...draft, scope: value as LinkPolicy["scope"] })}
                />
                {draft.scope !== "private" && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-ink-secondary">{draft.scope === "team" ? say.signed : say.anyone}</span>
                    <div className="w-32 shrink-0">
                      <Select
                        aria-label={say.role}
                        size="sm"
                        value={draft.role}
                        options={roles}
                        onValueChange={(value) => setDraft({ ...draft, role: value as ShareRole })}
                      />
                    </div>
                  </div>
                )}
                {(draft.scope !== policy.scope || draft.role !== policy.role) && (
                  <ConfirmButton
                    act={words.work.files.common.save}
                    title={say.confirm}
                    description={`${say[draft.scope]} · ${say[draft.role]}`}
                    onConfirm={() =>
                      run(async () => {
                        await onPolicy(draft);
                        toast.success(say.changed);
                      }, true)
                    }
                  />
                )}
              </div>
              {!!activity.length && (
                <div className={`${panel} space-y-3`}>
                  <h4 className="text-heading font-medium">{say.activity}</h4>
                  {activity.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <Avatar size="xs" name={item.name} />
                      <span className="flex-1">
                        <span className="text-sm font-medium text-ink">{item.name}</span>{" "}
                        <span className="text-ink-secondary">{item.event}</span>
                      </span>
                      {item.time}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
