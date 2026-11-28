import { useState } from "react";

import { ActionList, type ActionListGroup } from "@/blocks/action-list/action-list";
import type { Demo } from "@/gallery/demo";
import { Avatar } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { DropdownMenuItem } from "@/ui/dropdown-menu";
import { toast } from "@/ui/toast-store";

const PEOPLE = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Linus Torvalds", "Margaret Hamilton", "Dennis Ritchie"];

function build(dismiss: (id: string, label: string) => void): ActionListGroup[] {
  return [
    {
      id: "approve",
      title: "Requests to approve",
      items: PEOPLE.map((name, index) => ({
        id: `approve-${index}`,
        title: `Request ${2040 + index}`,
        meta: `${name} · ${index + 1}d ago`,
        leading: <Avatar name={name} size="sm" />,
        trailing: `$${(420 + index * 135).toLocaleString("en")}`,
        onOpen: () => undefined,
        action: { label: "Approve", onAction: () => dismiss(`approve-${index}`, "Approved") },
        menu: <DropdownMenuItem>Reassign</DropdownMenuItem>,
      })),
    },
    {
      id: "overdue",
      title: "Overdue",
      items: [0, 1].map((index) => ({
        id: `overdue-${index}`,
        title: `Record ${311 + index}`,
        meta: "Waiting on the customer",
        trailing: <Badge tone="danger">{9 + index * 5} days late</Badge>,
        action: { label: "Send reminder", onAction: () => dismiss(`overdue-${index}`, "Reminder sent") },
      })),
    },
    { id: "review", title: "To review", items: [] },
  ];
}

function Live() {
  const [done, setDone] = useState<string[]>([]);
  const groups = build((id, label) => {
    setDone((previous) => [...previous, id]);
    toast({ title: label, tone: "success" });
  }).map((group) => ({ ...group, items: group.items.filter((item) => !done.includes(item.id)) }));
  return <ActionList groups={groups} empty={{ title: "Nothing needs you right now" }} />;
}

const demo: Demo = {
  title: "ActionList",
  summary: "Clear what needs attention: each row is a thing and its one verb.",
  states: [
    { id: "content", label: "Groups; an empty group is not drawn", render: () => <Live /> },
    { id: "loading", label: "Loading", render: () => <ActionList groups={[]} loading /> },
    { id: "empty", label: "Empty", render: () => <ActionList groups={[]} empty={{ title: "Nothing needs you right now", description: "New requests show up here as they come in." }} /> },
    { id: "error", label: "Error", render: () => <ActionList groups={[]} error={{ message: "The queue could not be loaded.", onRetry: () => undefined }} /> },
  ],
};

export default demo;
