import { useState } from "react";
import { TranslationFit } from "@/house/files/translation-fit";

export default function TranslationSample() {
  const [value,setValue] = useState("Guardar copia");
  return <TranslationFit className="mx-auto w-full max-w-md" label="Export · Español" original="Save copy" translation={value} width={144} limit={18} onSave={setValue} />;
}
