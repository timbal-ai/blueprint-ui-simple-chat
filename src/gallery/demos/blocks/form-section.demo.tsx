import { useState } from "react";

import { FormActions, FormSection } from "@/blocks/form-section/form-section";
import type { Demo } from "@/gallery/demo";
import { Field } from "@/ui/field";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Switch } from "@/ui/switch";

const SAVED = { name: "Grace Hopper", email: "grace@example.com", language: "en" };

function Profile({ failing }: { failing?: boolean }) {
  const [values, setValues] = useState(SAVED);
  const [saved, setSaved] = useState(SAVED);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  const set = (patch: Partial<typeof SAVED>) => {
    setValues({ ...values, ...patch });
    setStatus("idle");
  };

  return (
    <FormSection
      title="Profile"
      description="How you appear to your team"
      onSubmit={() => {
        setStatus("saving");
        window.setTimeout(() => {
          if (failing) return setStatus("failed");
          setSaved(values);
          setStatus("saved");
        }, 600);
      }}
      footer={
        <FormActions
          dirty={dirty}
          saving={status === "saving"}
          saved={status === "saved"}
          error={status === "failed" ? "Could not save. Try again." : null}
          onDiscard={() => set(saved)}
        />
      }
    >
      <Field label="Name">
        <Input value={values.name} onChange={(event) => set({ name: event.target.value })} required />
      </Field>
      <Field label="Email" hint="Used to sign in and for notifications">
        <Input type="email" value={values.email} onChange={(event) => set({ email: event.target.value })} required />
      </Field>
      <Field label="Language">
        <Select value={values.language} onValueChange={(language) => set({ language })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="es">Spanish</SelectItem>
            <SelectItem value="fr">French</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </FormSection>
  );
}

const demo: Demo = {
  title: "FormSection",
  summary: "A group of related settings in one frame, with its own save.",
  states: [
    { id: "content", label: "With save: change a field", render: () => <div className="max-w-xl"><Profile /></div> },
    { id: "failing", label: "A save that fails", render: () => <div className="max-w-xl"><Profile failing /></div> },
    {
      id: "instant",
      label: "Switches that apply at once",
      render: () => (
        <div className="max-w-xl">
          <FormSection title="Notifications" description="What reaches your inbox">
            <Field label="Mentions" hint="When someone mentions you" layout="inline">
              <Switch defaultChecked />
            </Field>
            <Field label="Weekly summary" layout="inline">
              <Switch />
            </Field>
          </FormSection>
        </div>
      ),
    },
    { id: "loading", label: "Loading", render: () => <div className="max-w-xl"><FormSection title="Profile" loading>{null}</FormSection></div> },
    {
      id: "error",
      label: "Error",
      render: () => (
        <div className="max-w-xl">
          <FormSection title="Profile" error={{ message: "Your profile could not be loaded.", onRetry: () => undefined }}>
            {null}
          </FormSection>
        </div>
      ),
    },
  ],
};

export default demo;
