import { useState } from "react";
import { DisplaySettings } from "@/house/overlay/display-settings";
import { readDisplay } from "@/house/overlay/preferences";

const views = ["List", "Board", "Timeline"].map(label => ({ value: label, label }));
const fields = ["Route", "Driver", "Depot", "Departure"].map(label => ({ value: label, label }));
const name = "dispatch-demo";

export default function SettingsSample() {
  const [value, setValue] = useState(() => readDisplay(name, views, fields));
  return <div className="mx-auto max-w-md text-center">
    <DisplaySettings name={name} views={views} fields={fields} value={value} onChange={setValue} />
    <p className="mt-3 text-xs text-ink-secondary">{value.view} · {value.visible.join(" · ")}</p>
  </div>;
}
