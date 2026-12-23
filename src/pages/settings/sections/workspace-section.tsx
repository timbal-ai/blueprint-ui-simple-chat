import { useState, type FormEvent } from "react";

import { saveError, saveSettings, useSettings } from "@/domain/settings";
import { SettingsError } from "@/pages/settings/settings-parts";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { SettingsGroup } from "@/house/controls/settings-row";
import { Skeleton, SkeletonGroup } from "@/stacks/ui/skeleton";
import { words } from "@/house/locale";

const say = words.settings.workspace;

/** The workspace's own settings: a form with one save. */
export function WorkspaceSection() {
  const settings = useSettings();
  // What the backend last confirmed, once a save went through.
  const [confirmed, setConfirmed] = useState<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);

  const saved = confirmed ?? settings.data?.workspace.name ?? "";
  const name = draft ?? saved;
  const dirty = draft !== null && draft.trim() !== saved;
  const saving = status === "saving";

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!dirty || saving) return;
    setStatus("saving");
    setError(null);
    saveSettings({ workspace: { name: name.trim() } })
      .then((next) => {
        setConfirmed(next.workspace.name);
        setDraft(null);
        setStatus("saved");
      })
      .catch((reason: unknown) => {
        console.error("[settings] could not save the workspace", reason);
        // The reader's input stays in the field.
        setError(saveError(reason));
        setStatus("idle");
      });
  };

  return (
    <SettingsGroup title={say.title} description={say.description} className="max-w-none!">
      {settings.error ? (
        <SettingsError title={say.loadFailed} error={settings.error} onRetry={settings.refresh} />
      ) : !settings.data ? (
        <SkeletonGroup className="flex flex-col gap-4 px-5 py-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex h-5 items-center">
              <Skeleton width={120} />
            </div>
            <Skeleton shape="block" height={36} radius={14} />
          </div>
          <div className="flex justify-end gap-2">
            <Skeleton shape="block" width={68} height={32} radius={999} />
            <Skeleton shape="block" width={52} height={32} radius={999} />
          </div>
        </SkeletonGroup>
      ) : (
        <form onSubmit={save} className="flex flex-col gap-4 px-5 py-4">
          <Input
            label={say.name}
            value={name}
            maxLength={60}
            required
            error={error ?? undefined}
            onValueChange={(value) => {
              setDraft(value);
              setStatus("idle");
            }}
          />
          <div className="flex flex-wrap items-center justify-end gap-2">
            <p role="status" className="mr-auto text-sm text-ink-tertiary">
              {status === "saved" && !dirty ? say.saved : ""}
            </p>
            <Button
              variant="ghost"
              size="sm"
              disabled={!dirty || saving}
              onClick={() => {
                setDraft(null);
                setError(null);
              }}
            >
              {say.discard}
            </Button>
            <Button type="submit" size="sm" loading={saving} disabled={!dirty}>
              {say.save}
            </Button>
          </div>
        </form>
      )}
    </SettingsGroup>
  );
}
