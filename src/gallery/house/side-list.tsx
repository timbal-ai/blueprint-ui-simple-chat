import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { toast } from "@/house/controls/toast";
import { Receipt as BillingIcon } from "@/house/icons";
import { Bolt, Bug, Clock, File, Inbox, Mail, MessageSquare, Play, Tasks } from "@/house/icons";
import { SideList } from "@/house/menu/side-list";
import { Switch } from "@/stacks/ui/switch";

export default function Sample() {
  const [mode, setMode] = useState("agents");
  const [active, setActive] = useState("scan");
  const [changed, setChanged] = useState(false);
  const [approved, setApproved] = useState(false);
  const agents = [
    { label: "Running", items: [
      { id: "scan", label: "Delivery monitor", detail: "Checking 18 routes", icon: <Play /> },
      ...(approved ? [{ id: "batch", label: "Invoice review", detail: "Sorting by due date", icon: <Play /> }] : []),
    ] },
    { label: "Needs approval", items: approved ? [] : [
      { id: "batch", label: "Invoice review", detail: "Read 42 receipts", icon: <Clock />, action: { label: "Allow", onSelect: () => {
        setApproved(true);
        toast.success("Review started", { action: { label: "Undo", onClick: () => setApproved(false) } });
      } } },
    ] },
    { label: "Failed", items: [{ id: "labels", label: "Label printer", detail: "Printer offline", icon: <Bug /> }] },
    { label: "Idle", items: [{ id: "shift", label: "Shift planner", icon: <Bolt /> }] },
  ];
  const files = [
    { label: "Open", items: [{ id: "log", label: "release.md", icon: <File /> }] },
    { label: "Repository", items: [{ id: "src", label: "src", children: [
      { id: "app", label: "app.ts", detail: "Modified · 8 lines", icon: <File /> },
      { id: "tests", label: "tests", children: [{ id: "spec", label: "billing.test.ts", detail: "Added · 23 lines", icon: <File /> }] },
      ...(changed ? [] : [{ id: "config", label: "config.ts", icon: <File /> }]),
    ] }] },
  ];
  const queues = [
    { label: "My queues", items: [
      { id: "mine", label: "Assigned to me", count: 9, detail: "2 due soon · 7 min left", icon: <Inbox /> },
      { id: "follow", label: "Follow up", count: 4, icon: <Tasks /> },
    ] },
    { label: "Team queues", items: [{ id: "bill", label: "Billing", count: 128, icon: <BillingIcon /> }] },
    { label: "Channels", items: [{ id: "email", label: "Email", count: 34, icon: <Mail /> }, { id: "chat", label: "Chat", count: 6, icon: <MessageSquare /> }] },
  ];
  return <div className="mx-auto w-full max-w-xs space-y-3">
    <SegmentedControl aria-label="Panel" value={mode} options={[{ value: "agents", label: "Agents" }, { value: "dev", label: "Developer" }, { value: "inbox", label: "Inbox" }]}
      onValueChange={value => { setMode(value); setActive(value === "agents" ? "scan" : value === "dev" ? "app" : "mine"); }} />
    <SideList key={mode} label={mode === "agents" ? "Operations" : mode === "dev" ? "ledger" : "Support"}
      groups={mode === "agents" ? agents : mode === "dev" ? files : queues} active={active} onSelect={setActive}
      tools={mode === "dev" && <Switch label="Changed only" checked={changed} onCheckedChange={setChanged} />} />
  </div>;
}
