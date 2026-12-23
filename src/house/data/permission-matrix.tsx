import { Fragment, useState } from "react";

import { Select } from "@/house/controls/select";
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
}

/**
 * Who can do what: permissions down the side in groups, a column per role, so
 * two roles are compared on one line. On a phone it is one role at a time. A
 * locked role shows what it has and cannot be changed.
 */
export function PermissionMatrix({ label, roles, groups, value, onChange, disabled, className }: PermissionMatrixProps) {
  const phone = useMediaQuery("(max-width: 639.98px)");
  const [picked, setPicked] = useState(() => (roles.find((role) => !role.locked) ?? roles[0])?.id ?? "");
  const shown = phone ? roles.filter((role) => role.id === picked) : roles;

  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      {phone ? <Select label={words.blocks.roles.role} options={roles.map((role) => ({ value: role.id, label: role.label }))} value={picked} onValueChange={setPicked} /> : null}
      <div className="min-w-0 overflow-clip rounded-(--r-card) bg-card shadow-(--shadow-surface)">
        <SideScroll role="region" aria-label={label}>
          <table className="w-full border-collapse text-body text-ink">
            <thead className={phone ? "sr-only" : undefined}>
              <tr>
                <th scope="col" className="sticky left-0 z-1 bg-card px-4 py-2.5 text-left text-xs font-medium text-ink-secondary">{words.blocks.roles.permission}</th>
                {shown.map((role) => <th key={role.id} scope="col" className="min-w-24 px-3 py-2.5 text-center text-xs font-medium text-ink">{role.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <Fragment key={group.label}>
                  <tr>
                    <th scope="colgroup" colSpan={shown.length + 1} className="border-t border-hairline bg-surface-sunken px-4 py-1.5 text-left text-xs font-medium text-ink-secondary">{group.label}</th>
                  </tr>
                  {group.permissions.map((permission) => (
                    <tr key={permission.id} className="border-t border-hairline">
                      <th scope="row" className="sticky left-0 z-1 min-w-44 bg-card px-4 py-2.5 text-left font-normal">
                        {permission.label}
                        {permission.detail ? <span className="block text-xs text-ink-secondary">{permission.detail}</span> : null}
                      </th>
                      {shown.map((role) => (
                        <td key={role.id} className="px-3 py-2.5">
                          <span className="flex justify-center">
                            <Checkbox
                              aria-label={words.blocks.roles.cell(role.label, permission.label)}
                              checked={value[role.id]?.includes(permission.id) ?? false}
                              disabled={disabled || role.locked}
                              onCheckedChange={(allowed) => onChange(role.id, permission.id, allowed)}
                            />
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
