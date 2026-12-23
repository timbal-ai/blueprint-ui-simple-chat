import { useState } from "react";

import { SectionHeading } from "@/house/layout/panel";
import { Checklist } from "@/house/record/checklist";
import { toast } from "@/house/controls/toast";

import { PHASES, TASKS, TODAY } from "./checklist-data";

/**
 * A joiner's onboarding as a section of their page: three phases, one task
 * already late (the health check), the rest by their day; ticking one is the
 * page's write, with Undo.
 */
export default function ChecklistSample() {
  const [tasks, setTasks] = useState(TASKS);
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
      <SectionHeading title="Onboarding" />
      <Checklist
        label="Onboarding of Jon Etxeberria"
        phases={PHASES}
        tasks={tasks}
        today={TODAY}
        onToggle={(task, done) => {
          setTasks((current) => current.map((item) => (item.id === task.id ? { ...item, done } : item)));
          toast(done ? "Task done" : "Task open again", {
            action: { label: "Undo", onClick: () => setTasks((current) => current.map((item) => (item.id === task.id ? task : item))) },
          });
        }}
      />
    </div>
  );
}
