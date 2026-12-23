import { useState } from "react";
import { TranslationFit } from "@/house/files/translation-fit";

export default function TranslationSample() {
  const [value, setValue] = useState("Guardar otra versión");
  return (
    <TranslationFit
      label="Export action"
      subtitle="studio.export.copy · 15 characters"
      sourceLocale="Desktop · English"
      targetLocale="Mobile · Español"
      original="Save another version"
      translation={value}
      width={148}
      limit={15}
      onSave={setValue}
    />
  );
}
