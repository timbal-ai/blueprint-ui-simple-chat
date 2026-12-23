import { MapPin, Inbox, Truck } from "@/house/icons";
import { useState } from "react";
import { SetupWizard, type SetupWizardProps } from "@/house/access/setup-wizard";
import { Button } from "@/stacks/ui/button";

const topics = [
  { id: "field", label: "Field visits", icon: <MapPin />, value: "Schedule" },
  { id: "supply", label: "Parts and supplies", icon: <Truck />, value: "Inventory" },
  { id: "support", label: "Customer support", icon: <Inbox />, value: "Inbox" },
];

export default function SetupSample() {
  const [workspace, setWorkspace] = useState<Parameters<SetupWizardProps["onFinish"]>[0]>();
  return workspace ? (
    <div className="mx-auto grid max-w-sm gap-4 wrap-anywhere">
      <h2 className="text-heading font-medium">{workspace.name}</h2>
      {topics
        .filter(({ id }) => workspace.topics.includes(id))
        .map(({ id, label }) => (
          <p key={id}>{label}</p>
        ))}
      {workspace.emails.map((email) => (
        <p key={email}>
          {email} · {workspace.rolesByEmail?.[email]} · Invited
        </p>
      ))}
      <Button variant="outline" onClick={() => setWorkspace(undefined)}>
        Set up another workspace
      </Button>
    </div>
  ) : (
    <SetupWizard
      topics={topics}
      onFinish={setWorkspace}
      initial={{
        name: "Northwind Field",
        host: "crew.example/",
        domain: "northwind.example",
        owner: "Nina Vega",
        ownerEmail: "nina@northwind.example",
        names: { "rae@northwind.example": "Rae Chen", "max@northwind.example": "Max Luna" },
        isAvailable: (address) => !["admin", "northwind", "support"].includes(address),
        emails: ["rae@northwind.example", "max@northwind.example"],
        regions: ["Ireland", "Canada"],
        sizes: ["3–8", "9–25", "26+"],
        roles: ["Editor", "Coordinator", "Observer"],
        description: "Choose a home for the field crew, then bring in your colleagues.",
      }}
    />
  );
}
