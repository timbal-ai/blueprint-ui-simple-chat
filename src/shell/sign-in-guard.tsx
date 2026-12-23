import { useEffect, useState, type ReactNode } from "react";
import { useOptionalSession } from "@timbal-ai/timbal-react";

import { words } from "@/house/locale";
import { storageKey } from "@/lib/storage";
import { EmptyState } from "@/stacks/ui/empty-state";
import { Skeleton } from "@/stacks/ui/skeleton";

/** When the last redirect to the platform's login left this tab. */
const LOGIN_AT = storageKey("login-at");
/** A login that comes back without a session inside this window is a failed login, not a new visit. */
const LOOP_MS = 30_000;
/** How long the session check may take before it is shown as failed. */
const WAIT_MS = 15_000;

function readLoginAt() {
  try {
    return Number(window.sessionStorage.getItem(LOGIN_AT) ?? 0) || 0;
  } catch {
    return 0;
  }
}

function writeLoginAt(value: number | null) {
  try {
    if (value === null) window.sessionStorage.removeItem(LOGIN_AT);
    else window.sessionStorage.setItem(LOGIN_AT, String(value));
  } catch {
    // Storage blocked: the guard cannot count, and the runtime's own redirect applies.
  }
}

function Frame({ children }: { children: ReactNode }) {
  return <div className="grid min-h-dvh place-items-center bg-card p-6">{children}</div>;
}

/**
 * Around the runtime's `AuthGuard`, which sends a signed-out person to the
 * platform's login and back. When the login itself fails it comes back
 * without a session and the guard would send it again, forever: this one
 * counts, and a second redirect within 30 seconds stops and says what
 * happened, with a way to try again. It also stops waiting on a session check
 * that never answers (the API down, a preview frame that never hands the
 * session over) and says so, instead of a spinner that never ends.
 */
export function SignInGuard({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const session = useOptionalSession();
  const [slow, setSlow] = useState(false);

  const waiting = Boolean(session && enabled && (session.loading || session.configStatus === "loading" || session.configStatus === "unavailable"));
  const signedIn = Boolean(session?.isAuthenticated || session?.isOpenProject);
  // The same test `AuthGuard` makes before it redirects (`requireAuth` is set on it).
  const mustSignIn = Boolean(session && enabled && !waiting && !signedIn && !session.isEmbedded && session.authRequired);
  // Read once per page load, before this load writes its own mark: a recent mark means the last load already went to the login.
  const [arrivedAfterLogin] = useState(() => Date.now() - readLoginAt() < LOOP_MS);
  const looping = mustSignIn && arrivedAfterLogin;

  useEffect(() => {
    if (!waiting) {
      setSlow(false);
      return;
    }
    const timer = window.setTimeout(() => setSlow(true), WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [waiting]);

  // Written during render: `AuthGuard`, a child, redirects while it renders, before any effect runs.
  if (signedIn && readLoginAt()) writeLoginAt(null);
  else if (mustSignIn && !looping) writeLoginAt(Date.now());

  if (!session || !enabled) return <>{children}</>;

  if (waiting && slow) {
    return (
      <Frame>
        <EmptyState
          variant="error"
          title={words.shell.sessionSlow}
          description={words.shell.sessionSlowText}
          primaryAction={{ label: words.layout.retry, onClick: () => window.location.reload() }}
        />
      </Frame>
    );
  }

  if (looping) {
    const returnTo = encodeURIComponent(window.location.pathname + window.location.search);
    return (
      <Frame>
        <EmptyState
          variant="error"
          title={words.shell.signInFailed}
          description={words.shell.signInFailedText}
          primaryAction={{
            label: words.shell.signIn,
            onClick: () => {
              writeLoginAt(Date.now());
              window.location.href = `/api/auth/login?return_to=${returnTo}`;
            },
          }}
          secondaryAction={{ label: words.shell.reload, onClick: () => window.location.reload() }}
        />
      </Frame>
    );
  }

  if (waiting) {
    return (
      <Frame>
        <div role="status" aria-label={words.shell.checkingSession}>
          <Skeleton shape="block" width={160} height={12} />
        </div>
      </Frame>
    );
  }

  return <>{children}</>;
}
