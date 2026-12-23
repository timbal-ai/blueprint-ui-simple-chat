import { useState } from "react";
import { WorkspaceSettings, type WorkspacePreferences } from "@/house/access/workspace-settings";
import { today } from "@/house/format";
async function checkAddress(slug: string) {
  await new Promise((resolve) => window.setTimeout(resolve, slug === "office" ? 900 : 180));
  if (slug === "offline") return "failed" as const;
  return ["office", "studio", "team"].includes(slug) ? ("taken" as const) : ("free" as const);
}
export default function Sample() {
  const [value, set] = useState<WorkspacePreferences>(() => ({
      name: "North Pier",
      slug: "north-pier",
      language: "English",
      logo: new File(
        [
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="midnightblue"/><path d="M9 33V14L25 33V14M32 34V14Q44 14 38 23Q36 25 32 25" fill="none" stroke="white" stroke-width="4" stroke-linejoin="round"/></svg>',
        ],
        "pier.svg",
        { type: "image/svg+xml" },
      ),
    })),
    [deleted, remove] = useState(false),
    [date, stamp] = useState("2026-12-17");
  return deleted ? (
    <p>North Pier workspace deleted.</p>
  ) : (
    <WorkspaceSettings
      id="wk_NP723"
      host="work.example"
      owner="Ira Neal"
      members={14}
      projects={36}
      storage="301 GB"
      languages={["English", "Español", "Français"]}
      onCheckAddress={checkAddress}
      value={value}
      savedAt={date}
      onSave={(v) => {
        set(v);
        stamp(today());
      }}
      onDelete={() => remove(true)}
    />
  );
}
