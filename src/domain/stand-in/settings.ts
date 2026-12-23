import { reply, route } from "@/house/stand-in/stand-in";
import type { Member, Settings, SettingsPatch } from "@/domain/settings";

const settings: Settings = {
  workspace: { name: "Northfield Studio" },
  notifications: { mentions: true, assignments: true, weeklySummary: false, productNews: false },
};

let members: Member[] = [
  { id: "m-1", name: "Mara Ellison", email: "mara@example.com", role: "owner", status: "active" },
  { id: "m-2", name: "Tomas Reyes", email: "tomas@example.com", role: "admin", status: "active" },
  { id: "m-3", name: "Ines Varga", email: "ines@example.com", role: "member", status: "active" },
  { id: "m-4", name: "", email: "lee@example.com", role: "member", status: "invited" },
];

const roleOf = (body: unknown) => ((body as { role?: unknown })?.role === "admin" ? "admin" : "member");

/** The settings page's routes (`domain/settings.ts`), kept for this page view. */
export const SETTINGS_ROUTES = [
  route("GET", "/api/settings", () => settings),
  route("PATCH", "/api/settings", ({ body }) => {
    const patch = (body ?? {}) as SettingsPatch;
    if (patch.workspace?.name !== undefined && !patch.workspace.name.trim()) return reply(422, { error: "The workspace needs a name" });
    Object.assign(settings.workspace, patch.workspace);
    Object.assign(settings.notifications, patch.notifications);
    return settings;
  }),
  route("GET", "/api/settings/members", () => members),
  route("POST", "/api/settings/members", ({ body }) => {
    const email = String((body as { email?: unknown })?.email ?? "").trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return reply(422, { error: "That is not an email address" });
    if (members.some((member) => member.email === email)) return reply(409, { error: `${email} is already in this workspace` });
    const member: Member = { id: `m-${Date.now()}`, name: "", email, role: roleOf(body), status: "invited" };
    members = [...members, member];
    return reply(201, member);
  }),
  route("PATCH", "/api/settings/members/:id", ({ params, body }) => {
    const member = members.find((item) => item.id === params.id);
    if (!member) return reply(404, { error: "Not found" });
    if (member.role === "owner") return reply(403, { error: "The owner cannot be changed" });
    member.role = roleOf(body);
    return member;
  }),
  route("DELETE", "/api/settings/members/:id", ({ params }) => {
    const member = members.find((item) => item.id === params.id);
    if (!member) return reply(404, { error: "Not found" });
    if (member.role === "owner") return reply(403, { error: "The owner cannot be changed" });
    members = members.filter((item) => item !== member);
    return undefined;
  }),
];
