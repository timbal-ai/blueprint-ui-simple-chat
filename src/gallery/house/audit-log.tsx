import { AuditLog } from "@/house/list/audit-log";
import { addDays, today } from "@/house/format";
import { Users, ShieldCheck, Calendar, Mail, File } from "@/house/icons";
import { team } from "./people-data";
export default function AuditSample() {
  const rows = [
    ["Staff", "invited a print operator", "", "Invitation sent"],
    ["Security", "changed session lifetime", "30 days", "5 days"],
    ["Publishing", "released a new edition", "Proof", "Published"],
    ["Mail", "updated the sender", "Press", "Studio"],
    ["Calendar", "moved handover", "Friday", "Monday"],
    ["Security", "required device checks", "No", "Yes"],
    ["Staff", "promoted a designer", "Reader", "Author"],
    ["Publishing", "restored the autumn issue", "Archived", "Draft"],
    ["Calendar", "confirmed a site visit", "Tentative", "Booked"],
    ["Mail", "turned off reminders", "Daily", "Off"],
    ["Staff", "ended a contract", "Active", "Closed"],
    ["Security", "enabled passkeys", "Off", "On"],
    ["Calendar", "added a press slot", "", "Thursday"],
    ["Publishing", "archived a draft", "Draft", "Archived"],
    ["Staff", "created a team", "", "Night shift"],
    ["Security", "set a sign-in policy", "Optional", "Required"],
    ["Mail", "changed the newsletter cadence", "Daily", "Monthly"],
  ];
  return (
    <AuditLog
      subtitle="Estuary Editions · Studio clock"
      retentionDays={180}
      events={rows.map(([area, action, before, after], i) => {
        const at = `${addDays(today(), -Math.floor(i ** 1.4 / 8))}T${15 - (i % 5)}:26:00`,
          id = `LOG-${803 - i}`,
          actor = team[i % 7],
          source = i % 3 ? "Browser" : "Studio app";
        return {
          id,
          actor,
          action,
          at,
          before,
          after,
          source,
          area,
          sensitive: area === "Security",
          icon: { Staff: Users, Mail, Calendar, Security: ShieldCheck, Publishing: File }[area],
          data: { id, at, actor, source, area, action, change: { before, after } },
        };
      })}
    />
  );
}
