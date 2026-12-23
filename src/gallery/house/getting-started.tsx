import { useState } from "react";
import { GettingStarted } from "@/house/access/getting-started";
import { addDays, today } from "@/house/format";

const tasks = [
  [
    "Name your studio",
    "crew.example/inkstone",
    "Use Inkstone",
    "Set the address",
    "Choose a public name",
    "Check spelling before sharing",
  ],
  [
    "Add dispatchers",
    "Give the morning shift access",
    "Add crew",
    "Review the crew list",
    "Choose their roles",
    "Check the available seats",
  ],
  [
    "Link your calendar",
    "Bring appointments into the dispatch queue",
    "Link Dayline",
    "See changes as they happen",
    "Block time for travel",
    "Avoid overlapping visits",
  ],
  [
    "Confirm the company domain",
    "Recognise mail from inkstone.example",
    "Verify domain",
    "Open the verification email",
    "Check the domain",
    "Confirm your address",
  ],
  [
    "Plan a first route",
    "Group visits in the same district",
    "Create route",
    "Choose a depot",
    "Assign the nearest crew",
    "Set a return time",
  ],
  [
    "Set a weekly digest",
    "Send a summary to coordinators",
    "Enable digest",
    "Select the reporting day",
    "Include unassigned work",
    "Review missed stops",
  ],
];
export default function StartSample() {
  const [done, set] = useState<Record<string, string>>({ "0": addDays(today(), -3), "1": addDays(today(), -2) });
  return (
    <GettingStarted
      title="Welcome to Inkstone, Rae"
      description="Prepare the crew for the first route."
      members={["Rae Chen", "Nina Vega", "Max Luna", "Ola Ryde"]}
      facts={[
        { label: "Crew", value: done[1] ? "4" : "1", detail: "Morning shift" },
        { label: "Calendars", value: done[2] ? "1" : "0", detail: "Dayline" },
        { label: "Routes", value: done[4] ? "1" : "0", detail: "North district" },
        { label: "Digest", value: done[5] ? "On" : "Off", detail: "Fridays" },
      ]}
      steps={tasks.map(([label, detail, action, ...benefits], i) => ({
        id: String(i),
        label,
        detail,
        action,
        benefits,
        faces: i === 1 && done[i] ? ["Nina Vega", "Max Luna", "Ola Ryde"] : undefined,
        minutes: i + 1,
        completed: done[i],
      }))}
      guides={tasks.slice(2).map(([label, detail, , ...tips], i) => ({
        id: label,
        label,
        minutes: 2 + i,
        step: String(i + 2),
        body: `${detail}. ${tips.join(". ")}.`,
      }))}
      onChange={(id, v) => set((prev) => ({ ...prev, [id]: v ? today() : "" }))}
    />
  );
}
