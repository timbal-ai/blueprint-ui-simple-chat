import { useState } from "react";
import { PortalAccess, type PortalAccessProps } from "@/house/access/portal-access";
import { Select } from "@/house/controls/select";
import { Button } from "@/stacks/ui/button";

const providers = [{ id: "north", label: "North ID" }, { id: "reed", label: "Reed" }];

export default function PortalSample() {
  const [mode, setMode] = useState("sign-in");
  const [done, setDone] = useState(false);
  const finish = () => setDone(true);
  const external = { providers, onProvider: finish };
  const examples: { label: string; props: PortalAccessProps }[] = [
    { label: "Sign in", props: { mode: "sign-in", ...external, accounts: ["jo@pine.example", "maya@reed.example"], onSignIn: finish } },
    { label: "Verification", props: { mode: "two-factor-verify", onVerify: finish, cooldown: 10, onResend: () => Promise.resolve() } },
    { label: "Registration", props: { mode: "sign-up", ...external, onRegister: () => Promise.resolve() } },
    { label: "Recovery", props: { mode: "reset-password", onSend: () => Promise.resolve(), onCheck: () => Promise.resolve(), onChange: finish } },
    { label: "Company", props: { mode: "sso-sign-in", onDiscover: (email) => providers[email.endsWith("@reed.example") ? 1 : 0], onContinue: finish, onPasskey: finish, onLink: () => Promise.resolve() } },
    { label: "Invitation", props: { mode: "accept-invite", workspace: "Pine Studio", inviter: "Maya Webb", members: [{ id: "jo", label: "Jo Vale" }, { id: "cam", label: "Cam Ridge" }], onJoin: finish } },
  ];
  return (
    <div className="mx-auto grid w-full max-w-sm gap-5">
      <Select label="Portal preview · sample details only" value={mode} onValueChange={(value) => { setMode(value); setDone(false); }}
        options={examples.map(({ label, props }) => ({ label, value: props.mode }))} />
      {done ? <Button variant="outline" onClick={() => setDone(false)}>Preview again</Button> :
        <PortalAccess {...examples.find((example) => example.props.mode === mode)!.props} />}
    </div>
  );
}
