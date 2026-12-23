import { useState } from "react";

import { SettingsGroup, SettingsRow } from "@/house/controls/settings-row";

export default function SettingsRowSample() {
  const [digest, setDigest] = useState(true);
  const [late, setLate] = useState(false);
  return (
    <SettingsGroup title="Notices" description="For everyone at Alder Workshop.">
      <SettingsRow variant="switch" label="Weekly summary" description="New invoices, every Monday at 9:00." checked={digest} onCheckedChange={setDigest} />
      <SettingsRow variant="switch" label="Late payments" description="The day after an invoice falls due." checked={late} onCheckedChange={setLate} />
    </SettingsGroup>
  );
}
