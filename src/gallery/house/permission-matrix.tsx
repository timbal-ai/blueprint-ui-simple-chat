import { useState } from "react";

import { PermissionMatrix, type PermissionGroup, type PermissionRole } from "@/house/data/permission-matrix";

const ROLES: PermissionRole[] = [
  { id: "owner", label: "Owner", locked: true },
  { id: "office", label: "Office" },
  { id: "engineer", label: "Engineer" },
];
const GROUPS: PermissionGroup[] = [
  { label: "Jobs", permissions: [{ id: "jobs.read", label: "See every job", detail: "Otherwise only their own" }, { id: "jobs.edit", label: "Create and move jobs" }] },
  { label: "Money", permissions: [{ id: "invoices.read", label: "See invoices" }, { id: "invoices.send", label: "Send invoices" }, { id: "pay.approve", label: "Approve payments" }] },
  { label: "Team", permissions: [{ id: "team.invite", label: "Invite people" }] },
];

/** What the office and the engineers can do; the owner's column is fixed. */
export default function PermissionMatrixSample() {
  const [value, setValue] = useState<Record<string, string[]>>({
    owner: GROUPS.flatMap((group) => group.permissions.map((permission) => permission.id)),
    office: ["jobs.read", "jobs.edit", "invoices.read", "invoices.send"],
    engineer: ["jobs.edit"],
  });
  return (
    <PermissionMatrix
      label="What each role can do"
      className="mx-auto w-full max-w-3xl"
      roles={ROLES}
      groups={GROUPS}
      value={value}
      onChange={(role, permission, allowed) => setValue((current) => ({ ...current, [role]: allowed ? [...current[role], permission] : current[role].filter((id) => id !== permission) }))}
    />
  );
}
