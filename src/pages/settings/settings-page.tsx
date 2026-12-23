import type { ComponentType } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";

import { AccountSection } from "@/pages/settings/sections/account-section";
import { AppearanceSection } from "@/pages/settings/sections/appearance-section";
import { MembersSection } from "@/pages/settings/sections/members-section";
import { NotificationsSection } from "@/pages/settings/sections/notifications-section";
import { WorkspaceSection } from "@/pages/settings/sections/workspace-section";
import { PageBody } from "@/shell/page-body";
import { words } from "@/house/locale";
import { Tabs } from "@/stacks/ui/tabs";

interface SettingsSection {
  /** The address: `/settings/<id>`. */
  id: string;
  label: string;
  /** The section's groups, top to bottom. */
  parts: ComponentType[];
}

/**
 * The sections, in the order the tabs list them. A product adds its own
 * (billing, integrations, API keys) as a file in `sections/` and a row here,
 * and removes the rows it has no backend for.
 */
const SECTIONS: SettingsSection[] = [
  { id: "account", label: words.settings.tabs.account, parts: [AccountSection, AppearanceSection] },
  { id: "notifications", label: words.settings.tabs.notifications, parts: [NotificationsSection] },
  { id: "workspace", label: words.settings.tabs.workspace, parts: [WorkspaceSection, MembersSection] },
];

const TABS = SECTIONS.map(({ id, label }) => ({ value: id, label }));

/**
 * Settings: the same screen in every app. Each section is a route
 * (`/settings/:section`) under a strip of tabs, and each of its groups is a
 * the base card in one narrow column.
 *
 * The account and the theme work with no backend. Notifications, the
 * workspace and its members read `/api/settings` (`domain/settings.ts` has the
 * contract); when a route is missing the group says so in place.
 *
 * @job Change how the app looks and who can use it.
 * @see The section's rows, one setting each, under the tabs that pick the section.
 * @act Each row's own control; a setting that takes effect at once needs no save.
 */
export default function SettingsPage() {
  const navigate = useNavigate();
  const { section } = useParams<{ section?: string }>();
  const current = SECTIONS.find((item) => item.id === (section ?? SECTIONS[0].id));
  if (!current) return <Navigate to={`/settings/${SECTIONS[0].id}`} replace />;

  return (
    <PageBody width="form">
      <Tabs label={words.settings.title} items={TABS} value={current.id} onValueChange={(id) => navigate(`/settings/${id}`)} />
      <div key={current.id} className="flex min-w-0 flex-col gap-6">
        {current.parts.map((Part, index) => (
          <Part key={index} />
        ))}
      </div>
    </PageBody>
  );
}
