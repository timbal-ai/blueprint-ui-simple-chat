import { useOptionalSession } from "@timbal-ai/timbal-react";

import { FormSection } from "@/blocks/form-section/form-section";
import { Avatar } from "@/ui/avatar";
import { Button } from "@/ui/button";
import { LogOut } from "@/ui/icons";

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
      <FormSection title="Account">
        <p className="text-sm text-ink-secondary">Sign-in is off in this environment, so there is no account to show.</p>
      </FormSection>
    );
  }

  const name = user.user_name || user.user_email;
  return (
    <FormSection
      title="Account"
      description="Your name and email are managed in your Timbal account"
      footer={
        <Button size="sm" onClick={() => session.logout()}>
          <LogOut />
          Sign out
        </Button>
      }
    >
      <div className="flex items-center gap-3">
        <Avatar name={name} size="md" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">{name}</p>
          <p className="truncate text-sm text-ink-tertiary">{user.user_email}</p>
        </div>
      </div>
    </FormSection>
  );
}
