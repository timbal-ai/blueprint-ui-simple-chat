import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { ChartBar, Calendar, Folder, Inbox, FileText, ListChecks } from "@/house/icons";
import { AppSwitcher } from "@/house/menu/app-switcher";

export default function Sample() {
  const [mode, setMode] = useState("grid");
  return <div className="flex flex-wrap items-center justify-center gap-4 py-6">
    <AppSwitcher grid={mode === "grid"} groups={[
      { label: "Workspace", apps: [
        { label: "Team calendar", icon: <Calendar />, href: "/gallery/house/team-calendar", description: "Coverage and leave" },
        { label: "Inbox", icon: <Inbox />, href: "/gallery/house/support-inbox", description: "Support requests" },
        { label: "Files", icon: <Folder />, href: "/gallery/house/file-browser", description: "Shared documents" },
      ] },
      { label: "Planning", apps: [
        { label: "Forecast", icon: <ChartBar />, href: "/gallery/house/usage-forecast", description: "Projected usage" },
        { label: "Review", icon: <FileText />, href: "/gallery/house/document-review", description: "Pending documents" },
        { label: "Projects", icon: <ListChecks />, href: "/gallery/house/project-timeline", description: "Delivery dates" },
      ] },
    ]} />
    <SegmentedControl aria-label="Layout" options={[{ value: "grid", label: "Grid" }, { value: "list", label: "List" }]} value={mode} onValueChange={setMode} />
  </div>;
}
