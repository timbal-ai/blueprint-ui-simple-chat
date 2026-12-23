import { clearApiCache } from "@/lib/api/use-api-query";
import { clearKept } from "@/lib/storage";

/**
 * Signs the person out and leaves nothing of theirs behind: what the browser
 * kept for them (`clearKept`), every answer read so far, then the runtime's
 * `logout` (its tokens, the platform's session, the login page). Every sign-out
 * control calls this, never `logout` alone.
 */
export function signOut(session: { logout: () => void } | null | undefined) {
  clearKept();
  clearApiCache();
  session?.logout();
}
