import { useState } from "react";
import { UrlInput } from "@/house/controls/url-input";

export default function UrlInputSample() {
  const [value, setValue] = useState("");
  return (
    <div data-field-demo="url-input" className="mx-auto w-full max-w-md space-y-3 text-body text-ink">
      <p className="font-medium">Tracking page</p>
      <UrlInput label="Tracking page" value={value} onChange={setValue} />
    </div>
  );
}
