import { useState } from "react";

import { FormActions, FormSection } from "@/blocks/form-section/form-section";
import { saveError, saveSettings, useSettings } from "@/templates/settings/settings-api";
import { Field } from "@/ui/field";
import { Input } from "@/ui/input";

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

  const save = () => {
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
    <FormSection
      title="Workspace"
      description="Shown to everyone in it"
      loading={settings.isLoading}
      error={settings.blockError}
      onSubmit={save}
      footer={
        <FormActions
          dirty={dirty}
          saving={status === "saving"}
          saved={status === "saved"}
          error={error}
          onDiscard={() => {
            setDraft(null);
            setError(null);
          }}
        />
      }
    >
      <Field label="Name">
        <Input
          value={name}
          maxLength={60}
          required
          onChange={(event) => {
            setDraft(event.target.value);
            setStatus("idle");
          }}
        />
      </Field>
    </FormSection>
  );
}
