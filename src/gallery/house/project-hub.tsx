import { useState } from "react";
import { ProjectHub, type ProjectTask } from "@/house/record/project-hub";
import { team } from "./people-data";
import { addDays, today } from "@/house/format";
const columns = [
  { id: "plan", title: "Plan", status: "todo" },
  { id: "work", title: "Making", status: "in-progress" },
  { id: "check", title: "Proof", status: "in-review" },
  { id: "live", title: "Ready", status: "done" },
] as const;
const areas = ["Design", "Editorial", "Print"];
const checklists = [
  ["Sketch wave and dune marks", "Check contrast at 8 pt", "Export vectors"],
  ["Confirm affiliations", "Collect author sign-off"],
  ["Compare recycled stocks", "Test opacity", "Reserve sheets"],
  ["Apply tab stops", "Cross-check page numbers"],
  ["Confirm contributor", "Edit opening paragraph", "Send for review"],
  [
    "Fold signatures",
    "Stitch spine",
    "Trim edges",
    "Check gutter",
    "Photograph sample",
  ],
  ["Measure flap", "Check crop marks", "Test folds"],
  ["Request originals", "Check licences", "Crop to square"],
  ["Calibrate screen", "Match printed swatches", "Approve proof"],
  ["Verify species names", "Check credits"],
];
function task(
  title: string,
  column: string,
  area: string,
  i: number,
): ProjectTask {
  return {
    id: `ED-${200 + i}`,
    code: `ED-${200 + i}`,
    title,
    column,
    team: area,
    assignee: { name: team[i % 5] },
    due: addDays(today(), 10 - i),
    priority: (["medium", "low", "high"] as const)[i % 3],
    comments: i % 4,
    labels: [{ label: ["Cover", "Layout", "Press", "Copy"][i % 4] }],
    steps: (checklists[i] ?? []).map((name, j) => ({
      id: String(j),
      owner: team[j],
      name,
      done: column === "live" || j < i % 3,
    })),
  };
}
export default function ProjectSample() {
  const [tasks, set] = useState<readonly ProjectTask[]>(() =>
    [
      "Draw section marks",
      "Update biographies",
      "Choose paper",
      "Set contents page",
      "Draft foreword",
      "Bind sample",
      "Test fold-out",
      "Author portraits",
      "Colour pass",
      "Review captions",
    ].map((name, i) =>
      task(name, columns[Math.floor((i * 4) / 10)].id, areas[[0,1,2,0,1,0,2,1,2,0][i]], i),
    ),
  );
  return (
    <ProjectHub
      name="Coastal field guide"
      path="Estuary Editions › Field notes"
      status="In production"
      deadline={addDays(today(), 14)}
      destination="Offset press"
      people={team.slice(0, 7)}
      online={team.slice(0, 5)}
      tasks={tasks}
      columns={columns}
      initialTask="ED-205"
      onChange={set}
      create={(title, column, area) => ({
        ...task(title, column, area || areas[0], tasks.length),
        steps: [],
        comments: 0,
        due: today(),
      })}
      onShare={() => navigator.clipboard.writeText(window.location.href)}
    />
  );
}
