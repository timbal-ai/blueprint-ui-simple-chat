import { useState } from "react";
import { RolesPermissions } from "@/house/list/roles-permissions";
import { toggle } from "@/house/assistant/actions";
import { team } from "./people-data";
const sensitive = ["Transfer ownership", "Issue refunds", "Edit payout account", "Delete studio"];
const groups = Object.entries({
  Publishing: ["Read proofs", "Upload artwork", "Release edition", "Archive jobs", "Export proofs"],
  Directory: ["List staff", "Invite staff", "Remove staff", "Edit titles"],
  Payments: ["Read statements", "Download reports", "Issue refunds", "Edit payout account"],
  Tools: ["Browse plugins", "Connect storage", "Update hooks"],
  Studio: ["Read log", "Edit branding", "Transfer ownership", "Delete studio"],
}).map(([label, items]) => ({
  label,
  permissions: items.map((id) => ({ id, label: id, detail: sensitive.includes(id) ? "Restricted" : undefined })),
}));
const ids = groups.flatMap((g) => g.permissions.map((p) => p.id));
const roles = ["Founder", "Lead", "Producer", "Reader", "Accounts"].map((label, i) => ({
  id: label,
  label,
  locked: i < 4,
  people: team.slice([0, 1, 4, 11, 15][i], [1, 4, 11, 15, 17][i]),
  description: [
    "Responsible for studio ownership.",
    "Runs the studio and its finances.",
    "Prepares and releases editions.",
    "Checks upcoming editions.",
    "Reconciles reports with the monthly ledger.",
  ][i],
}));
export default function RolesSample() {
  const [value, set] = useState<Record<string, string[]>>({
    Founder: ids,
    Lead: ids.slice(0, -2),
    Producer: ids.slice(0, 7),
    Reader: [ids[0], ids[5]],
    Accounts: [ids[0], ids[5], ids[9], ids[10], ids[16]],
  });
  const [last, stamp] = useState("Last revised by Alba Pons");
  return (
    <RolesPermissions
      roles={roles}
      groups={groups}
      value={value}
      sensitive={sensitive}
      fixed={ids.slice(-2)}
      expanded="Publishing"
      lastChange={last}
      onChange={(role, id, yes) => {
        set((old) => ({ ...old, [role]: old[role].includes(id) === yes ? old[role] : toggle(old[role], id) }));
        stamp(`Changed by you · ${id}`);
      }}
    />
  );
}
