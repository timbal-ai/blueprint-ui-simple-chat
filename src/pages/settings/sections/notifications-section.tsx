import { useState } from "react";

import { saveError, saveSettings, useSettings, type NotificationKey, type Settings } from "@/domain/settings";
import { SettingsError, SettingsRowsSkeleton } from "@/pages/settings/settings-parts";
import { SettingsGroup, SettingsRow } from "@/house/controls/settings-row";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";

const ROWS: NotificationKey[] = ["mentions", "assignments", "weeklySummary", "productNews"];
const say = words.settings.notifications;

/**
 * What reaches the reader's inbox. Each switch saves on its own: it flips at
 * once, and flips back with a message if the backend refuses.
 */
export function NotificationsSection() {
  const settings = useSettings();
  // What the backend last confirmed, once a switch has been touched.
  const [confirmed, setConfirmed] = useState<Settings["notifications"] | null>(null);
  const [pending, setPending] = useState<Partial<Settings["notifications"]>>({});
  const saved = confirmed ?? settings.data?.notifications;

  const toggle = (key: NotificationKey, value: boolean) => {
    setPending((previous) => ({ ...previous, [key]: value }));
    saveSettings({ notifications: { [key]: value } })
      .then((next) => setConfirmed(next.notifications))
      .catch((reason: unknown) => {
        console.error("[settings] could not save a notification setting", reason);
        toast.error(say.saveFailed, { description: saveError(reason), layout: "detailed" });
      })
      .finally(() =>
        setPending((previous) => {
          const rest = { ...previous };
          delete rest[key];
          return rest;
        }),
      );
  };

  return (
    <SettingsGroup title={say.title} description={say.description} className="max-w-none!">
      {settings.error ? (
        <SettingsError title={say.loadFailed} error={settings.error} onRetry={settings.refresh} />
      ) : saved ? (
        ROWS.map((key) => (
          <SettingsRow
            key={key}
            variant="switch"
            label={say[key].label}
            description={say[key].hint}
            checked={pending[key] ?? saved[key]}
            disabled={key in pending}
            onCheckedChange={(value) => toggle(key, value)}
          />
        ))
      ) : (
        <SettingsRowsSkeleton rows={ROWS.length} />
      )}
    </SettingsGroup>
  );
}
