import { useState } from "react";
import { ContactRecord, type Contact } from "@/house/record/contact-record";
import { Dialog } from "@/house/controls/dialog";
import { Button } from "@/stacks/ui/button";
import { safeHref } from "@/lib/safe-url";
import { addDays, today } from "@/house/format";
import { team, firms } from "./people-data";
const stages = ["Discovery", "Proposal", "Contract"],
  tags = ["Buyer", "Press lead", "Introducer", "Priority"];
export default function ContactSample() {
  const [target, reach] = useState<{ person: Contact; key: "email" | "phone" }>();
  const [rows, set] = useState<Contact[]>(() =>
    firms.map((company, i) => ({
      company,
      name: team[i + 4],
      id: company,
      position: ["Director", "Art buyer", "Studio manager", "Editor"][i % 4],
      owner: team[i % 4],
      stage: stages[i % 3],
      tags: [tags[i % 4]],
      email: `sales@studio${i}.example`,
      phone: `+1 202 555 010${i}`,
      last: addDays(today(), -i - 1),
      history: ["Called about proofs", "Sent pricing", "Met at print fair"].map((title, j) => ({
        id: title,
        title,
        kind: j === 0 ? "call" : j === 1 ? "message" : "note",
        body: j === 0 ? "Requested a second paper sample." : undefined,
        at: `${addDays(today(), -i - j * j - 1)}T1${3 - j}:12:00`,
        who: team[i % 4],
      })),
    })),
  );
  return (
    <>
      <ContactRecord
        contacts={rows}
        owners={team.slice(0, 4)}
        stages={stages}
        tags={tags}
        onChange={(c, patch) => set((old) => old.map((p) => (p.id === c.id ? { ...p, ...patch } : p)))}
        onReach={(person, key) => reach({ person, key })}
      />
      {target && (
        <Dialog
          open
          title={target.person.name}
          onOpenChange={() => reach(undefined)}
          description={target.person[target.key]}
          footer={
            <>
              {target.key === "email" && <a href={safeHref(`mailto:${target.person.email}`) ?? undefined}>Open mail</a>}
              <Button
                onClick={async () => {
                  await navigator.clipboard.writeText(target.person[target.key]);
                  reach(undefined);
                }}
              >
                Copy
              </Button>
            </>
          }
        />
      )}
    </>
  );
}
