import { useState } from "react";
import { addDays, today } from "@/house/format";
import { toast } from "@/house/controls/toast";
import { InviteLink } from "@/house/menu/invite-link";

export default function Sample() {
  const [settings, setSettings] = useState({ role: "Viewer", expiry: "7" });
  const [version, setVersion] = useState(1);
  return <div className="mx-auto max-w-md">
    <InviteLink label="Invite to dispatch" href={`https://yard.example/join/dispatch-${version}`} {...settings}
      roles={["Viewer", "Editor"].map(value => ({ label: value, value }))}
      periods={[{ value: "1", label: "1 day" }, { value: "7", label: "7 days" }, { value: "30", label: "30 days" }]}
      expiresOn={addDays(today(), Number(settings.expiry))}
      onChange={next => {
        setSettings(next);
        toast.success("Invite updated", { id: "invite", action: { label: "Undo", onClick: () => setSettings(settings) } });
      }} onReset={() => { setVersion(version + 1); toast.success("Link replaced", { id: "invite" }); }} />
  </div>;
}
