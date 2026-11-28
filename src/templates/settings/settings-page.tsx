import type { ComponentType } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import { PageBody } from "@/shell/page-body";
import { AccountSection } from "@/templates/settings/sections/account-section";
import { AppearanceSection } from "@/templates/settings/sections/appearance-section";
import { MembersSection } from "@/templates/settings/sections/members-section";
import { NotificationsSection } from "@/templates/settings/sections/notifications-section";
import { WorkspaceSection } from "@/templates/settings/sections/workspace-section";

interface SettingsSection {
  /** The address: `/settings/<id>`. */
  id: string;
  label: string;
  /** The section's frames, top to bottom. */
  parts: ComponentType[];
}

/**
 * The sections, in the order the nav lists them. A product adds its own
 * (billing, integrations, API keys) as a file in `sections/` and a row here,
 * and removes the rows it has no backend for.
 */
const SECTIONS: SettingsSection[] = [
  { id: "account", label: "Account", parts: [AccountSection, AppearanceSection] },
  { id: "notifications", label: "Notifications", parts: [NotificationsSection] },
  { id: "workspace", label: "Workspace", parts: [WorkspaceSection, MembersSection] },
];

const navRow =
  "flex h-8 shrink-0 items-center rounded-lg px-2.5 text-sm text-ink-secondary outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:bg-fill-hover hover:text-ink focus-visible:shadow-(--shadow-focus) aria-[current=page]:bg-fill-selected aria-[current=page]:font-medium aria-[current=page]:text-ink motion-reduce:transition-none";

/**
 * The settings template: the same screen in every app. Each section is a
 * route (`/settings/:section`), listed down the left on a wide screen and as
 * a strip above the content on a narrow one. A section is a column of
 * `FormSection`s: a form with one save, or switches that apply at once.
 *
 * The account and the theme work with no backend. Notifications, the
 * workspace and its members read `/api/settings` (settings-api.ts has the
 * contract); when a route is missing the section says so in place.
 */
export default function SettingsPage() {
  const { section } = useParams<{ section?: string }>();
  const current = SECTIONS.find((item) => item.id === (section ?? SECTIONS[0].id));
  if (!current) return <Navigate to={`/settings/${SECTIONS[0].id}`} replace />;

  return (
    <PageBody className="lg:flex-row lg:gap-10">
      <nav aria-label="Settings" className="-mx-1 flex shrink-0 gap-1 overflow-x-auto px-1 py-1 lg:w-44 lg:flex-col lg:overflow-visible">
        {SECTIONS.map((item) => (
          <Link key={item.id} to={`/settings/${item.id}`} aria-current={item.id === current.id ? "page" : undefined} className={navRow}>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="flex min-w-0 max-w-2xl flex-1 flex-col gap-6">
        {current.parts.map((Part, index) => (
          <Part key={index} />
        ))}
      </div>
    </PageBody>
  );
}
