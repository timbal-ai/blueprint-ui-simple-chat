import { useOptionalSession } from "@timbal-ai/timbal-react";

import { words } from "@/house/locale";
import { personName } from "@/lib/person-name";
import { signOut } from "@/lib/sign-out";
import { SettingsItem } from "@/pages/settings/settings-parts";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { SettingsGroup } from "@/house/controls/settings-row";

/**
 * Who is signed in. The account is the Timbal platform's: the name and the
 * email come from the session and are changed there, so this section has no
 * fields and no password.
 */
export function AccountSection() {
  const session = useOptionalSession();
  const user = session?.user;

  if (!user) {
    return (
      <SettingsGroup title={words.settings.profile.title} className="max-w-none!">
        <p className="px-5 py-4 text-sm text-ink-secondary">{words.settings.profile.noSignIn}</p>
      </SettingsGroup>
    );
  }

  const name = personName(user);
  return (
    <SettingsGroup title={words.settings.profile.title} description={words.settings.profile.manage} className="max-w-none!">
      <SettingsItem media={<Avatar name={name || undefined} size="md" />} label={name || words.settings.tabs.account} description={user.user_name ? user.user_email : undefined}>
        <Button variant="secondary" size="sm" onClick={() => signOut(session)}>
          {words.settings.profile.signOut}
        </Button>
      </SettingsItem>
    </SettingsGroup>
  );
}
