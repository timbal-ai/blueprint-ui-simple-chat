import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useExampleLook } from "@/gallery/look-switch";
import { StartDay } from "@/house/agent/start-day";
import { StartPage } from "@/house/agent/start-page";
import { BarChart } from "@/house/charts/bar-chart";
import { pct } from "@/house/format";
import { Checklist } from "@/house/record/checklist";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/stacks/ui/button";

import { AFTER, BEFORE, KITCHEN, RAIN, RAIN_AT, TASKS } from "./wedding-data";

const HOURS = RAIN.map((_, i) => `${12 + i}`);

/**
 * Who runs a wedding at an estate reads the day in order, standing up and on a
 * phone: what is done, what this hour needs and what comes. The rain is on the
 * hour it decides, not in a corner.
 *
 * @job Get this hour done before the next van arrives.
 * @see What is missing in the kitchen, and whether the ceremony gets wet.
 * @act Tick the kitchen, move the ceremony indoors.
 */
export default function WeddingStart() {
  useExampleLook({ accent: "#9b3fa8", nav: "rail", rail: "white", corners: "soft" });
  const navigate = useNavigate();
  const [tasks, setTasks] = useState(TASKS);
  const left = tasks.filter((task) => !task.done).length;
  return (
    <PageBody width="full">
      <ScreenHeader description="Olmo Estate · 118 guests" actions={<Button size="sm" variant="secondary" onClick={() => navigate("/gallery/screens/contacts")}>Suppliers</Button>} />
      <StartPage opening="day" name="Claudia" line={`${left ? `${left} things left in the kitchen before noon` : "The kitchen is ready"}, and rain is likely at the ceremony.`}>
        <StartDay
          label="Hours of the day"
          stops={[
            ...BEFORE.map((stop) => ({ ...stop, when: "past" as const })),
            {
              id: "kitchen",
              at: "11:00",
              title: "The kitchen moves in",
              note: "Salt & Bay · eleven people, two vans",
              when: "now",
              children: <Checklist label="Before the kitchen is ready" phases={KITCHEN} tasks={tasks} onToggle={(task, done) => setTasks(tasks.map((item) => (item.id === task.id ? { ...item, done } : item)))} />,
            },
            ...AFTER.map((stop) => ({
              ...stop,
              to: stop.id === "band" ? "/gallery/screens/contacts" : undefined,
              children: stop.id === "vows" ? (
                <div className="flex flex-col gap-3">
                  <BarChart title="Chance of rain" note={`Decide before ${RAIN_AT.decide}`} format={(value) => pct(value / 100)} labels={HOURS} highlight={HOURS.indexOf("17")} series={[{ label: "Rain", values: RAIN }]} height={120} />
                  <Button size="sm" className="self-start" onClick={() => navigate("/gallery/screens/cover")}>Move it to the hall</Button>
                </div>
              ) : undefined,
            })),
          ]}
        />
      </StartPage>
    </PageBody>
  );
}
