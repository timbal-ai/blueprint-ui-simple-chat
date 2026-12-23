import { words } from "@/house/locale";
import { apiSend } from "@/lib/api/request";
import { useApiQuery } from "@/lib/api/use-api-query";

/**
 * The settings screen's contract with the backend. Four routes, all under
 * `/api/settings`; the account itself (name, email, sign-in) is the Timbal
 * platform's and is not stored here.
 *
 *   GET    /api/settings                → Settings
 *   PATCH  /api/settings                → Settings   (body: SettingsPatch; 422 with `error` when a value is rejected)
 *   GET    /api/settings/members        → Member[]
 *   POST   /api/settings/members        → Member     (body: { email, role }; 409 when already a member)
 *   PATCH  /api/settings/members/:id    → Member     (body: { role })
 *   DELETE /api/settings/members/:id    → 204
 *
 * A product without one of these drops the section that reads it
 * (`SECTIONS` in settings-page.tsx) rather than leaving it to fail.
 */
export type NotificationKey = "mentions" | "assignments" | "weeklySummary" | "productNews";

export interface Settings {
  workspace: { name: string };
  notifications: Record<NotificationKey, boolean>;
}

export interface SettingsPatch {
  workspace?: Partial<Settings["workspace"]>;
  notifications?: Partial<Settings["notifications"]>;
}

export type MemberRole = "owner" | "admin" | "member";

export interface Member {
  id: string;
  /** Empty until an invited person signs in for the first time. */
  name: string;
  email: string;
  role: MemberRole;
  status: "active" | "invited";
}

export const useSettings = () => useApiQuery<Settings>("/api/settings");
export const saveSettings = (patch: SettingsPatch) => apiSend<Settings>("/api/settings", "PATCH", patch);

export const useMembers = () => useApiQuery<Member[]>("/api/settings/members");
export const inviteMember = (email: string, role: Exclude<MemberRole, "owner">) => apiSend<Member>("/api/settings/members", "POST", { email, role });
export const setMemberRole = (id: string, role: Exclude<MemberRole, "owner">) =>
  apiSend<Member>(`/api/settings/members/${encodeURIComponent(id)}`, "PATCH", { role });
export const removeMember = (id: string) => apiSend<void>(`/api/settings/members/${encodeURIComponent(id)}`, "DELETE");

/** The server's own words for a failed save, for the line beside the button. */
export function saveError(reason: unknown) {
  return reason instanceof Error && reason.message ? reason.message : words.settings.saveFailed;
}
