import { useState } from "react";

import { Combobox, type ComboboxGroup } from "@/stacks/ui/combobox";
import { Globe } from "@/house/icons";

const TIME_ZONES: ComboboxGroup[] = [
  {
    label: "Americas",
    options: [
      { value: "America/Los_Angeles", label: "Los Angeles", description: "Pacific Time", meta: "GMT−8", keywords: ["PT", "San Francisco", "Seattle"] },
      { value: "America/Chicago", label: "Chicago", description: "Central Time", meta: "GMT−6", keywords: ["CT", "Austin", "Dallas"] },
      { value: "America/New_York", label: "New York", description: "Eastern Time", meta: "GMT−5", keywords: ["ET", "Boston", "Miami"] },
    ],
  },
  {
    label: "Europe",
    options: [
      { value: "Europe/London", label: "London", description: "Greenwich Mean Time", meta: "GMT+0", keywords: ["GMT", "Dublin", "Lisbon"] },
      { value: "Europe/Madrid", label: "Madrid", description: "Central European Time", meta: "GMT+1", keywords: ["CET", "Paris", "Berlin"] },
    ],
  },
  {
    label: "Asia Pacific",
    options: [
      { value: "Asia/Singapore", label: "Singapore", description: "Singapore Time", meta: "GMT+8", keywords: ["SGT", "Kuala Lumpur"] },
      { value: "Asia/Tokyo", label: "Tokyo", description: "Japan Standard Time", meta: "GMT+9", keywords: ["JST", "Osaka"] },
    ],
  },
];

export default function ComboboxSample() {
  const [zone, setZone] = useState("Europe/Madrid");
  return (
    <div className="w-full max-w-xs">
      <Combobox
        label="Time zone"
        icon={<Globe />}
        placeholder="Search a city or a zone"
        options={TIME_ZONES}
        value={zone}
        onValueChange={setZone}
        emptyText={(query) => `No time zone matches “${query}”.`}
        hint="Meeting times and reminders follow this zone."
      />
    </div>
  );
}
