import { useState } from "react";
import { ShareFile, type FileMember, type LinkPolicy } from "@/house/files/share-file";

const people = [
  ["Ivo Bell", "Sound"],
  ["Liv Hoy", "Logistics"],
  ["Una Cruz", "Curatorial"],
  ["Miki Chen", "Film"],
  ["Ali Cole", "Studio"],
  ["Ena Weiss", "Production"],
].map(([name, team]) => ({ name, team, email: `${name.split(" ")[0].toLowerCase()}@example.org` }));

export default function ShareSample() {
  const [policy, setPolicy] = useState<LinkPolicy>({ scope: "team", role: "view" });
  const [activity, setActivity] = useState([
    { name: "Pia Sol", event: "revised the call sheet", time: "09:38" },
    { name: "Teo Costa", event: "flagged a tide change", time: "Mon" },
  ]);
  const [members, setMembers] = useState<FileMember[]>([
    { name: "Ana Ríos", email: "ana@example.org", role: "owner" },
    { name: "Pia Sol", email: "pia@example.org", role: "edit" },
    { name: "Teo Costa", email: "teo@example.org", role: "comment" },
    { name: "Jai Lu", email: "jai@example.org", role: "view" },
  ]);
  function log(event: string) {
    setActivity((list) => [{ name: "Ana Ríos", event, time: "Now" }, ...list].slice(0, 4));
  }
  return (
    <ShareFile
      label="Estuary field guide"
      subtitle="Ana Ríos · Updated 14 May, 09:38"
      members={members}
      publicView={policy.scope === "public"}
      onAccess={(open) => setPolicy({ scope: open ? "public" : "private", role: "view" })}
      onInvite={(member) => setMembers((list) => [...list, { ...member, name: member.email }])}
      sharing={{
        people,
        policy,
        link: "/gallery/house/share-file",
        teamSize: 26,
        activity,
        onGrant: ({ people, role, notify }) => {
          setMembers((list) => [...list, ...people.map((person) => ({ ...person, role }))]);
          log(`${notify ? "invited" : "added"} ${people.map((person) => person.name).join(", ")}`);
        },
        onPolicy: (value) => {
          setPolicy(value);
          log("changed link access");
        },
        onMember: ({ person, role }) => {
          setMembers((list) => [
            ...list.filter((item) => item.email !== person.email),
            ...(role === "remove" ? [] : [{ ...person, role }]),
          ]);
          log(`changed access for ${person.name}`);
        },
        preview: (member) => (
          <article className="space-y-4 text-sm leading-6">
            <header>
              <h4 className="text-heading font-medium">Harbour recordings</h4>
              <p className="text-xs text-ink-secondary">Location brief · 4 min</p>
            </header>
            <p>
              We need both teams on the north pier before the first ferry.{" "}
              <span className="underline decoration-dashed underline-offset-4">Bring two sets of waders.</span>
            </p>
            {member.role !== "view" && (
              <p className="rounded-lg bg-surface-sunken p-3 text-xs">
                Teo Costa · High water is earlier this week. Can we move the launch forward?
              </p>
            )}
            <h5 className="text-heading font-medium">Call sheet</h5>
            {[
              ["Crew", "Meet", "Launch"],
              ["Audio", "05:10", "05:45"],
              ["Camera", "05:30", "06:00"],
              ["Skipper", "05:00", "05:40"],
            ].map((row) => (
              <div key={row[0]} className="grid grid-cols-3 border-b border-hairline pb-2 text-xs">
                {row.map((cell) => (
                  <span key={cell}>{cell}</span>
                ))}
              </div>
            ))}
            <h5 className="text-heading font-medium">Delivery</h5>
            <p className="text-xs leading-6">
              May 17 · Label the reels
              <br />
              May 21 · Mix review with the crew
              <br />
              May 25 · Museum handover
            </p>
          </article>
        ),
      }}
    />
  );
}
