import { Fragment, useState, type ReactNode } from "react";

import { Select } from "@/house/controls/select";
import { Check } from "@/house/icons";
import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/stacks/ui/checkbox";

export interface PermissionRole {
  id: string;
  label: string;
  /** Its permissions are fixed: an owner who can do everything. */
  locked?: boolean;
}

export interface PermissionGroup {
  label: string;
  permissions: readonly { id: string; label: string; detail?: string }[];
}

export interface PermissionMatrixProps {
  label: string;
  roles: readonly PermissionRole[];
  groups: readonly PermissionGroup[];
  /** What each role may do, by role id. */
  value: Readonly<Record<string, readonly string[]>>;
  /** One box ticked or cleared. The page keeps it; the server enforces it. */
  onChange: (role: string, permission: string, allowed: boolean) => void;
  disabled?: boolean;
  className?: string;
  comparison?: {
    role: string;
    pick: (role: string) => void;
    header: (role: PermissionRole) => ReactNode;
    group: (group: PermissionGroup) => ReactNode;
    summary: (group: PermissionGroup, role: PermissionRole) => ReactNode;
    folded: (group: PermissionGroup) => boolean;
    fixed: (permission: string) => boolean;
  };
}

/**
 * Who can do what: permissions down the side in groups, a column per role, so
 * two roles are compared on one line. On a phone it is one role at a time. A
 * locked role shows what it has and cannot be changed.
 */
export function PermissionMatrix({ label, roles, groups, value, onChange, disabled, className, comparison }: PermissionMatrixProps) {
  const phone = useMediaQuery("(max-width: 639.98px)");
  const [local, setLocal] = useState(() => (roles.find((role) => !role.locked) ?? roles[0])?.id ?? "");
  const picked = comparison?.role ?? local;
  const setPicked = comparison?.pick ?? setLocal;
  const shown = phone ? roles.filter((role) => role.id === picked) : roles;

  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      {phone ? <Select label={words.blocks.roles.role} options={roles.map((role) => ({ value: role.id, label: role.label }))} value={picked} onValueChange={setPicked} /> : null}
      <div className={cn("min-w-0 overflow-clip rounded-(--r-card) bg-card", !comparison && "shadow-(--shadow-surface)")}>
        <SideScroll role="region" aria-label={label}>
          <table className="w-full border-collapse text-body text-ink">
            <thead className={phone ? "sr-only" : undefined}>
              <tr>
                <th scope="col" className="sticky left-0 z-1 bg-card px-4 py-2.5 text-left text-xs font-medium text-ink-secondary">{words.blocks.roles.permission}</th>
                {shown.map((role) => <th key={role.id} scope="col" className={cn("min-w-20 px-1 py-2.5 text-center text-xs font-medium text-ink", !comparison && "min-w-24 px-3", comparison?.role===role.id && "bg-surface-sunken")}>{comparison?.header(role) ?? role.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <Fragment key={group.label}>
                  {comparison ? <tr className="border-t border-hairline">
                    <th scope="row" className="text-left font-medium">{comparison.group(group)}</th>
                    {shown.map(role=><td key={role.id} className={cn("text-center text-xs",role.id===picked&&"bg-surface-sunken")}>{comparison.summary(group,role)}</td>)}
                  </tr> : <tr>
                    <th scope="colgroup" colSpan={shown.length + 1} className="border-t border-hairline bg-surface-sunken px-4 py-1.5 text-left text-xs font-medium text-ink-secondary">{group.label}</th>
                  </tr>}
                  {!comparison?.folded(group) && group.permissions.map((permission) => (
                    <tr key={permission.id} className={comparison?"hover:bg-fill":"border-t border-hairline"}>
                      <th scope="row" className="sticky left-0 z-1 min-w-44 bg-card px-4 py-2.5 text-left font-normal">
                        {permission.label}
                        {permission.detail ? <span className="block text-xs text-ink-secondary">{permission.detail}</span> : null}
                      </th>
                      {shown.map((role) => (
                        <td key={role.id} className={cn("px-3 py-2.5",comparison?.role===role.id&&"bg-surface-sunken")}>
                          <span className="flex justify-center">
                            {comparison && (role.locked || comparison.fixed(permission.id))
                              ? <span role="checkbox" aria-label={words.blocks.roles.cell(role.label,permission.label)} aria-disabled="true" aria-checked={!!value[role.id]?.includes(permission.id)} className="grid size-4 place-items-center rounded-full border border-dash aria-checked:border-transparent aria-checked:bg-ink aria-checked:text-card">
                                {value[role.id]?.includes(permission.id) && <Check className="size-3"/>}
                              </span>
                              : <Checkbox className={comparison ? "people-round" : undefined}
                              aria-label={words.blocks.roles.cell(role.label, permission.label)}
                              checked={value[role.id]?.includes(permission.id) ?? false}
                              disabled={disabled || role.locked || comparison?.fixed(permission.id)}
                              onCheckedChange={(allowed) => onChange(role.id, permission.id, allowed)}
                            />}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </SideScroll>
      </div>
    </div>
  );
}
