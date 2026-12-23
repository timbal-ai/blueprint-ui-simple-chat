import { useState } from "react";
import { SetupWizard, type SetupWizardProps } from "@/house/access/setup-wizard";
import { Button } from "@/stacks/ui/button";

const topics = [{ id: "field", label: "Field visits" }, { id: "supply", label: "Parts and supplies" }, { id: "support", label: "Customer support" }];

export default function SetupSample() {
  const [workspace, setWorkspace] = useState<Parameters<SetupWizardProps["onFinish"]>[0]>();
  return workspace ? <div className="mx-auto grid max-w-sm gap-4 wrap-anywhere">
    <h2 className="text-heading font-medium">{workspace.name}</h2>
    {topics.filter(({ id }) => workspace.topics.includes(id)).map(({ id, label }) => <p key={id}>{label}</p>)}
    {workspace.emails.map((email) => <p key={email}>{email} · Invited</p>)}
    <Button variant="outline" onClick={() => setWorkspace(undefined)}>Set up another workspace</Button>
  </div> : <SetupWizard topics={topics} onFinish={setWorkspace} />;
}
