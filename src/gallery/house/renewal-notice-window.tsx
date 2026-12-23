import { useState } from "react";
import { RenewalNoticeWindow } from "@/house/money/renewal-notice-window";
export default function Sample() {
  const [date, set] = useState<string | null>(null);
  return (
    <RenewalNoticeWindow
      label="Supplier renewal"
      contract="Canto Press · Annual print licence"
      amount={965000}
      renewal="2027-06-17"
      today="2027-05-06"
      noticeDays={24}
      clause="Clause 6 · 24 days in writing"
      offsets={[28, 10, 5]}
      previewDate="2027-05-21"
      reminder={date}
      onSave={set}
    />
  );
}
