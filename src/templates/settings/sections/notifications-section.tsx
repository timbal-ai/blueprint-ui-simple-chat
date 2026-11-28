import { useState } from "react";

import { FormSection } from "@/blocks/form-section/form-section";
import { saveError, saveSettings, useSettings, type NotificationKey, type Settings } from "@/templates/settings/settings-api";
import { Field } from "@/ui/field";
import { Switch } from "@/ui/switch";
import { toast } from "@/ui/toast-store";

const ROWS: { key: NotificationKey; label: string; hint: string }[] = [
  { key: "mentions", label: "Mentions", hint: "When someone mentions you" },
  { key: "assignments", label: "Assignments", hint: "When something is assigned to you" },
  { key: "weeklySummary", label: "Weekly summary", hint: "Monday morning, what happened last week" },
  { key: "productNews", label: "Product news", hint: "New features, a few times a year" },
];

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
        toast({ title: "Could not save", description: saveError(reason), tone: "error" });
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
    <FormSection title="Notifications" description="What we email you about" loading={settings.isLoading} error={settings.blockError}>
      {saved
        ? ROWS.map((row) => (
            <Field key={row.key} label={row.label} hint={row.hint} layout="inline">
              <Switch checked={pending[row.key] ?? saved[row.key]} disabled={row.key in pending} onCheckedChange={(value) => toggle(row.key, value)} />
            </Field>
          ))
        : null}
    </FormSection>
  );
}
