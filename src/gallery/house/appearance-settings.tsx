import { useState } from "react";
import { AppearanceSettings, type AppearancePreferences } from "@/house/access/appearance-settings";
import { today } from "@/house/format";
export default function Sample() {
  const [value, set] = useState<AppearancePreferences>({ theme: "auto", compact: false, icons: false, size: 14, contrast: false }),
    [date, stamp] = useState("2026-12-17");
  return (
    <AppearanceSettings
      value={value}
      savedAt={date}
      onSave={(v) => {
        set(v);
        stamp(today());
      }}
      workspace="North Pier"
      messages={["Crew call", "Lighting notes", "Paper stock", "Voice tracks", "New rushes", "Sound mix", "Site permit", "Expenses"].map(
        (subject, i) => ({
          subject,
          name: ["Ari West", "Ira Neal", "Paz Río", "Leon Qin"][i % 4],
          time: ["10:24", "9:08", "Mon", "Fri"][Math.floor(i / 2)],
        }),
      )}
    />
  );
}
