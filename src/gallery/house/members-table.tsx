import { useState } from "react";
import { MembersTable, type WorkspaceMember } from "@/house/list/members-table";
import { addDays, today } from "@/house/format";
import { team } from "./people-data";
const roles = ["Reader", "Author", "Manager"];
function invitation(email: string, role: string, age = 0) {
  return { id: email, email, role, invite: { by: team[0], at: addDays(today(), -age), expires: addDays(today(), 8 - age) } };
}
export default function MembersSample() {
  const [members, set] = useState<WorkspaceMember[]>(() => [
    ...team
      .slice(0, 11)
      .map((name, i) => ({
        name,
        id: name,
        email: name.split(" ")[0].toLowerCase() + "@estuary.example",
        role: i === 0 ? "Founder" : roles[i < 3 ? 2 : i < 8 ? 1 : 0],
        locked: i === 0,
        me: i === 0,
        last: new Date(Date.now() - i ** 4 * 400000).toISOString(),
        active: i < 9,
      })),
    invitation("art@mesa.example", roles[0], 3),
    invitation("web@finch.example", roles[1], 5),
  ]);
  return (
    <MembersTable
      members={members}
      roles={roles}
      seats={18}
      onRole={(m, role) => set((old) => old.map((p) => (p.id === m.id ? { ...p, role } : p)))}
      onInvite={(email, role) => set((old) => [...old, invitation(email, role)])}
      onResend={(m) => set((old) => old.map((p) => (p.id === m.id ? invitation(m.email, m.role) : p)))}
      onRemove={(m) => set((old) => old.filter((p) => p.id !== m.id))}
    />
  );
}
