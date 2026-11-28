import type { Demo } from "@/gallery/demo";
import { AccountSection } from "@/templates/settings/sections/account-section";
import { AppearanceSection } from "@/templates/settings/sections/appearance-section";
import { MembersSection } from "@/templates/settings/sections/members-section";
import { NotificationsSection } from "@/templates/settings/sections/notifications-section";
import { WorkspaceSection } from "@/templates/settings/sections/workspace-section";

const column = "flex max-w-2xl flex-col gap-6";

/** The template's own sections, reading the real `/api/settings` routes. The whole screen is at `/settings`. */
const demo: Demo = {
  title: "Settings",
  summary: "The settings screen every app shares. Open it whole at /settings.",
  states: [
    {
      id: "account",
      label: "Account and appearance: no backend needed",
      render: () => (
        <div className={column}>
          <AccountSection />
          <AppearanceSection />
        </div>
      ),
    },
    { id: "notifications", label: "Notifications: each switch saves on its own", render: () => <div className={column}><NotificationsSection /></div> },
    {
      id: "workspace",
      label: "Workspace: a form with one save, and the members",
      render: () => (
        <div className={column}>
          <WorkspaceSection />
          <MembersSection />
        </div>
      ),
    },
  ],
};

export default demo;
