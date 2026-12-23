import { useState } from "react";

import { Tabs, type TabItem } from "@/stacks/ui/tabs";
import { CreditCard, FileText, History, Paperclip } from "@/house/icons";

const SECTIONS: TabItem[] = [
  {
    value: "overview",
    label: "Overview",
    icon: <FileText size={16} />,
    content: "Invoice INV-2043 for Brightside Dental: $960.00, issued February 4 and due February 18.",
  },
  {
    value: "payments",
    label: "Payments",
    icon: <CreditCard size={16} />,
    count: 2,
    content: "Two payments received: $400.00 by card on February 9 and $260.00 by bank transfer on February 12.",
  },
  {
    value: "activity",
    label: "Activity",
    icon: <History size={16} />,
    count: 8,
    content: "Sent by Maya Okafor, opened three times, and a reminder went out on February 16.",
  },
  {
    value: "files",
    label: "Files",
    icon: <Paperclip size={16} />,
    content: "INV-2043.pdf and the signed treatment-room estimate are attached.",
  },
];

export default function TabsSample() {
  const [tab, setTab] = useState("overview");
  return (
    <div className="w-full max-w-xl">
      <Tabs label="Invoice sections" items={SECTIONS} value={tab} onValueChange={setTab} />
    </div>
  );
}
