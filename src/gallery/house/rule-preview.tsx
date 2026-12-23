import { useState } from "react";
import { RulePreview, type Retention } from "@/house/reliability/rule-preview";
const events = ["ev_92", "ev_11", "ev_06", "ev_92", "ev_37", "ev_37"].map((key, i) => ({
  key,
  id: String(i),
  at: `2026-12-15T16:41:${["31.105", "32.270", "32.270", "34.919", "36.234", "39.603"][i]}Z`,
  record: `po_${key.slice(3)}8`,
  client: ["Web 8", "Android 6", "iOS 9", "Web 8 · retry", "iOS 9", "iOS 9 · retry"][i],
}));
export default function PreviewSample() {
  const [active, enable] = useState<{ rule: Retention; at: string }>();
  return (
    <RulePreview
      label="Duplicate deliveries"
      note="Storefront · payment.captured · Dec 15, 16:41 UTC"
      kind="events"
      events={events}
      enabled={active?.rule}
      enabledAt={active?.at}
      onEnable={(rule) => enable({ rule, at: new Date().toISOString() })}
    />
  );
}
