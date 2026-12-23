import { useState } from "react";
import { DurationInput } from "@/house/controls/duration-input";

export default function DurationInputSample() {
  const [value, setValue] = useState(2700);
  return (
    <div data-field-demo="duration-input" className="mx-auto w-full max-w-md space-y-3 text-body text-ink">
      <p className="font-medium">Site visit</p>
      <DurationInput label="Site visit" value={value} onChange={setValue} />
    </div>
  );
}
