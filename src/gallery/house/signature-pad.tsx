import { useState } from "react";
import { SignaturePad } from "@/house/controls/signature-pad";
import { num } from "@/house/format";

export default function SignaturePadSample() {
  const [svg, setSvg] = useState("");
  return (
    <div data-field-demo="signature-pad" className="mx-auto w-full max-w-md space-y-3 text-body text-ink">
      <p className="font-medium">Delivery receipt</p>
      <SignaturePad onExport={setSvg} />
      {svg && <p className="text-xs text-ink-secondary">Receipt signature · SVG · {num(new Blob([svg]).size)} bytes</p>}
    </div>
  );
}
