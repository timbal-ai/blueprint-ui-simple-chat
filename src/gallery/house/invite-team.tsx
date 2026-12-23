import { useState } from "react";
import { InviteTeam, type Invitation } from "@/house/access/invite-team";
import { today, addDays } from "@/house/format";

const roles = ["Coordinator", "Observer", "Manager"].map((label, i) => ({ value: label, label, free: i === 1 }));
const address = (name: string) => `${name.split(" ")[0].toLowerCase()}@inkstone.example`;
export default function InviteSample() {
  const [pending, set] = useState<Invitation[]>(() =>
    ["Ivo Est", "Luz Carr", "Kit Bruno"].map((name, i) => ({
      email: address(name),
      name,
      role: roles[i].value,
      sent: addDays(today(), -2 - i * 4),
      expires: addDays(today(), 6 - i * 4),
    })),
  );
  return (
    <InviteTeam
      team="Inkstone"
      description="The link works for eight days. Only Inkstone colleagues can join."
      capacity={11}
      pending={pending}
      members={["Jo Vale", "Rae Chen", "Nina Vega", "Max Luna", "Ola Ryde", "Bo Finn"].map((name) => ({ name, email: address(name) }))}
      link="https://crew.example/inkstone/join"
      initial={[address("Milo"), address("Ada")]}
      roles={roles}
      onSend={(emails, role) =>
        set((rows) => [
          ...emails.map((email) => ({ email, role, sent: today(), expires: addDays(today(), 8) })),
          ...rows.filter((x) => !emails.includes(x.email)),
        ])
      }
      onRole={(email, role) => set((rows) => rows.map((x) => (x.email === email ? { ...x, role } : x)))}
      onWithdraw={(email) => set((rows) => rows.filter((x) => x.email !== email))}
    />
  );
}
