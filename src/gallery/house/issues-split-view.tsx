import { useState } from "react";
import { IssueSplit, type Issue, type IssueState } from "@/house/record/issue-split";
import { applyIssueEdit } from "@/house/record/issue-model";

const states: IssueState[] = [
  { id: "build", label: "Building", stage: "active" },
  { id: "test", label: "Checking", stage: "review" },
  { id: "ready", label: "Ready", stage: "waiting" },
  { id: "later", label: "Deferred", stage: "parked" },
  { id: "live", label: "Shipped", stage: "done" },
  { id: "closed", label: "Dropped", stage: "cancelled" },
];
const people = ["Nora Vale", "Kai Silva", "Ada Blake", "Leo Kim", "Tess Holt"];
const labels = ["Routing", "Map", "Mobile", "Dispatch", "Access", "Safety"].map(label => ({ id: label, label }));
const base = {
  author: people[1], team: "Fleet", opened: "2026-12-15", due: "2026-12-28", priority: "medium", owner: people[0],
  points: 2, labels: ["Dispatch"], comments: [],
} satisfies Partial<Issue>;
const initial: Issue[] = [
  { ...base, id: "VAN-86", title: "Flag stops outside the delivery window", state: "build", priority: "high", points: 5,
    description: "Moving a stop can push the next arrival past closing time. Mark late stops on the route before the dispatcher assigns a driver.",
    labels: ["Routing", "Map"], change: { name: "fleet / planner · MR-163", status: "Draft · 4 checks passed" },
    comments: [
      { id: "a", author: people[1], time: "Dec 18", text: "The last pickup at the market has a hard cutoff at four.", reactions: [{ emoji: "👀", count: 3 }] },
      { id: "b", author: people[0], time: "Dec 21", text: "The preview now shows how many minutes late we’ll be.", reactions: [{ emoji: "👏", count: 2, mine: true }] },
      { id: "c", author: people[2], time: "09:35", text: "@Nora Vale Can we include the unloading time too?" },
    ] },
  { ...base, id: "VAN-91", title: "Pin the depot to the route map", state: "build", owner: people[2], points: 3, labels: ["Map"],
    description: "Keep the departure point visible when a dispatcher adds a return trip.",
    comments: [{ id: "d", author: people[3], time: "08:10", text: "North depot has two loading bays. Use the selected bay as the origin." }] },
  { ...base, id: "VAN-72", title: "Separate breaks from idle time", state: "test", author: people[4], owner: people[3], priority: "high", points: 5,
    description: "Scheduled breaks currently count as delays on the driver report. Exclude them from idle minutes.", change: { name: "fleet / reports · MR-158", status: "Awaiting review" } },
  { ...base, id: "VAN-78", title: "Show gate codes only to drivers", state: "test", labels: ["Access"], owner: people[1],
    description: "Hide access notes from the public tracking page and check the driver view." },
  { ...base, id: "VAN-95", title: "Warn on overweight loads", state: "ready", priority: "urgent", owner: people[4], points: 8, labels: ["Safety"],
    description: "Compare the combined weight of all parcels with the payload limit before releasing a van." },
  { ...base, id: "VAN-97", title: "Add a second contact per stop", state: "ready", priority: "low", owner: null, due: null,
    description: "Allow a backup phone number for locked sites." },
  { ...base, id: "VAN-99", title: "Retry offline proof uploads", state: "ready", priority: "high", points: 3, owner: null, labels: ["Mobile"],
    description: "Queue signature photos in the driver app until a signal returns." },
  { ...base, id: "VAN-65", title: "Sort manifests by loading bay", state: "live", owner: people[2], points: 5,
    description: "Group outgoing parcels by door before printing the morning manifest.", change: { name: "fleet / print · MR-141", status: "Merged" } },
  { ...base, id: "VAN-71", title: "Include return mileage", state: "live", owner: people[0], points: 3, labels: ["Routing"],
    description: "Include the drive back to the depot in the daily distance." },
  { ...base, id: "OPS-53", team: "Support", title: "Send revised arrival times", state: "build", owner: people[3], points: 3,
    description: "Notify the receiving desk when a route changes by more than fifteen minutes." },
];

export default function IssueSample() {
  const [issues, setIssues] = useState(initial);
  return <IssueSplit cycle={{ name: "Dispatch cycle 12", project: "Relay", from: "2026-12-16", to: "2026-12-30" }}
    today="2026-12-23" team="Fleet" viewer={people[0]} issues={issues} states={states} people={people} labels={labels}
    onEdit={(id, edit) => setIssues(rows => rows.map(row => row.id === id ? applyIssueEdit(row, edit) : row))} />;
}
