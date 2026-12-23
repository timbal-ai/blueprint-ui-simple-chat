import { useState } from "react";
import { ProfileSettings, type ProfilePreferences } from "@/house/access/profile-settings";
import { today } from "@/house/format";
export default function Sample() {
  const [value, set] = useState<ProfilePreferences>({
      first: "Ira",
      last: "Neal",
      handle: "ira_n",
      display: "full",
      job: "Location producer",
      place: "Bristol, UK",
      team: "Production",
      pronouns: "They/them",
      about: "I coordinate crews and locations. Ask me about permits and joining a shoot.",
      local: true,
      zone: "Europe/London",
      language: "English",
      date: "medium",
      monday: true,
      clock: true,
    }),
    [date, stamp] = useState("2026-12-17");
  return (
    <ProfileSettings
      value={value}
      savedAt={date}
      onSave={(v) => {
        set(v);
        stamp(today());
      }}
      email="ira@northpier.example"
      teams={["Production", "Audio", "Field crew"]}
      pronouns={["They/them", "She/her", "He/him", "—"]}
      languages={["English", "Español", "Français"]}
      zones={Intl.supportedValuesOf("timeZone")}
      now={new Date()}
    />
  );
}
