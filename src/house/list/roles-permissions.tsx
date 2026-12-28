import { Meter } from "@/house/figures/marks";
import { StatusBadge } from "@/house/state/status-badge";
import { config } from "@/app/config";
import { useState } from "react";
import {
  PermissionMatrix,
  type PermissionRole,
  type PermissionGroup,
} from "@/house/data/permission-matrix";
import { useAction, toggle } from "@/house/assistant/actions";
import { words } from "@/house/locale";
import { num } from "@/house/format";
import { ChevronRight, ChevronDown } from "@/house/icons";
import { Avatar } from "@/stacks/ui/avatar";
import { Blank, PeoplePanel } from "./people-parts";
export interface AccessRole extends PermissionRole {
  people: readonly string[];
  description: string;
}
export interface RolesPermissionsProps {
  roles: readonly AccessRole[];
  groups: readonly PermissionGroup[];
  value: Readonly<Record<string, readonly string[]>>;
  sensitive: readonly string[];
  fixed: readonly string[];
  expanded?: string;
  lastChange?: string;
  onChange: (role: string, id: string, allow: boolean) => void | Promise<void>;
}
function Faces({ people }: { people: readonly string[] }) {
  return (
    <span className="flex justify-center -space-x-1">
      {people.slice(0, 3).map((name, i) => (
        <Avatar key={i} name={name} size="xs" />
      ))}
      {people.length > 3 && (
        <span className="rounded-full bg-fill px-1">
          +{num(people.length - 3)}
        </span>
      )}
    </span>
  );
}
export function RolesPermissions({
  roles,
  groups,
  value,
  sensitive,
  fixed,
  expanded,
  lastChange,
  onChange,
}: RolesPermissionsProps) {
  const w = words.work.people,
    [id, pick] = useState(roles.find((r) => !r.locked)?.id),
    [open, show] = useState<readonly string[]>([expanded ?? groups[0]?.label]),
    { busy, run } = useAction();
  const current = roles.find((r) => r.id === id) ?? roles[0],
    permissions = groups.flatMap((g) => g.permissions);
  if (!current) return <Blank />;
  const allowed = (role: PermissionRole, g?: PermissionGroup) =>
    (g?.permissions ?? permissions).filter((p) =>
      value[role.id]?.includes(p.id),
    );
  const granted = allowed(current);
  const capabilities = granted.map((p) =>
    p.label.toLocaleLowerCase(config.locale),
  );
  const list = new Intl.ListFormat(config.locale, {
    type: "conjunction",
  }).format(capabilities);
  const count = (rs: readonly AccessRole[]) =>
    num(rs.reduce((n, r) => n + r.people.length, 0));
  return (
    <PeoplePanel
      primary
      className="@container"
      title={w.grants}
      subtitle={lastChange}
      end={
        <div className="flex flex-wrap gap-4 rounded-xl bg-surface-sunken px-4 py-2 text-xs text-ink-secondary">
          {[
            [w.people, count(roles)],
            [w.roles, num(roles.length)],
            [
              w.sensitive,
              count(
                roles.filter((r) =>
                  allowed(r).some((p) => sensitive.includes(p.id)),
                ),
              ),
            ],
          ].map(([label, n]) => (
            <div key={label}>
              {label}
              <p className="text-heading font-medium tabular-nums text-ink">
                {n}
              </p>
            </div>
          ))}
        </div>
      }
    >
      <div className="grid items-start gap-5 @4xl:grid-cols-3">
        <PermissionMatrix
          className="@4xl:col-span-2"
          label={w.grants}
          roles={roles}
          groups={groups}
          value={value}
          disabled={busy}
          onChange={(role, id, yes) => {
            pick(role);
            void run(
              () => onChange(role, id, yes),
              w.saved,
              () => onChange(role, id, !yes),
            );
          }}
          comparison={{
            role: current.id,
            pick,
            fixed: (id) => fixed.includes(id),
            folded: (g) => !open.includes(g.label),
            header: (r) => (
              <button
                aria-pressed={r.id === current.id}
                onClick={() => pick(r.id)}
                className="space-y-1 rounded-lg px-1 py-2 hover:bg-fill"
              >
                <span className="text-sm font-medium text-ink">{r.label}</span>
                <span className="block text-ink-secondary">
                  {num(allowed(r).length)}/{num(permissions.length)}
                </span>
                <Faces people={roles.find((x) => x.id === r.id)!.people} />
              </button>
            ),
            group: (g) => {
              const Icon = open.includes(g.label) ? ChevronDown : ChevronRight;
              return (
                <button
                  className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-left text-sm font-medium hover:bg-fill"
                  aria-expanded={open.includes(g.label)}
                  onClick={() => show(toggle(open, g.label))}
                >
                  <Icon className="size-4" />
                  {g.label}
                </button>
              );
            },
            summary: (g, r) => (
              <div className="mx-auto w-10 space-y-1 text-ink-secondary">
                <Meter className="h-1 w-full"
                  max={g.permissions.length}
                  value={allowed(r, g).length}
                />
                {num(allowed(r, g).length)}/{num(g.permissions.length)}
              </div>
            ),
          }}
        />
        <aside className="space-y-4 rounded-2xl bg-surface-sunken p-4">
          <h4 className="text-heading font-medium">
            {current.label}{" "}
            <StatusBadge>{current.locked ? w.fixed : w.custom}</StatusBadge>
          </h4>
          <p className="text-xs text-ink-secondary">
            {!granted.length
              ? w.noAccess
              : granted.length > 6
                ? current.description
                : `${w.roleHelp} ${list}.`}
          </p>
          <div className="flex items-center gap-3 border-y border-hairline py-3 text-xs">
            <Faces people={current.people} />
            <div>
              {w.people} · {num(current.people.length)}
              <div className="text-ink-secondary">
                {current.people.join(", ")}
              </div>
            </div>
          </div>
          <dl className="space-y-3 text-xs">
            {groups.map((g) => (
              <div className="flex gap-3" key={g.label}>
                <dt className="w-1/3 shrink-0 text-ink-secondary">{g.label}</dt>
                <dd>
                  {allowed(current, g)
                    .map((p) => p.label)
                    .join(", ") || w.none}
                </dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </PeoplePanel>
  );
}
