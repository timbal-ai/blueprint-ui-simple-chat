import { lazy, Suspense, type ReactNode } from "react";
import { AuthGuard, SessionProvider } from "@timbal-ai/timbal-react";
import { BrowserRouter, Route } from "react-router-dom";

import { config } from "@/app/config";
import { CopilotRoute } from "@/house/agent/copilot-route";
import HomePage from "@/pages/home-page";
import { AppShell } from "@/shell/app-shell";
import NotFoundPage from "@/shell/not-found-page";
import { PageFallback } from "@/shell/page-fallback";
import { PageRoutes } from "@/shell/page-routes";
import { SignInGuard } from "@/shell/sign-in-guard";
import { Toaster } from "@/house/controls/toast";

const SettingsPage = lazy(() => import("@/pages/settings/settings-page"));
// Its code is fetched once the first page has settled, so opening it never shows a placeholder.
window.setTimeout(() => void import("@/pages/settings/settings-page").catch(() => {}), 2000);
// The gallery, every block and piece running: only in a showcase build, never in a product.
// Compared on `import.meta.env` itself, not `config.showcase`: only a literal lets the build drop the chunk.
const Gallery = import.meta.env.VITE_SHOWCASE === "1" ? lazy(() => import("@/gallery/gallery-routes")) : null;

/**
 * Every screen is a route under the shell layout: a page in `src/pages/`, a
 * `<Route>` here and its row in `app/nav.ts`.
 *
 * Auth is the platform's: `AuthGuard` (no `renderLogin`) sends signed-out
 * users to the Timbal login page and back; `SignInGuard` around it stops a
 * login that keeps coming back without a session, and a session check that
 * never answers. The stand-in data needs none (`config.auth`).
 */
export default function App() {
  return (
    <SessionProvider enabled={config.auth}>
      <BrowserRouter>
        <PageRoutes>
          <Route
            element={
              <SignInGuard enabled={config.auth}>
                <AuthGuard requireAuth enabled={config.auth}>
                  <AppShell />
                </AuthGuard>
              </SignInGuard>
            }
          >
            <Route index element={<HomePage />} />
            {config.copilot ? <Route path="chat" element={<CopilotRoute />} /> : null}
            <Route path="settings" element={<Lazy page={<SettingsPage />} />} />
            <Route path="settings/:section" element={<Lazy page={<SettingsPage />} />} />
            {Gallery ? <Route path="gallery/*" element={<Lazy page={<Gallery />} />} /> : null}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </PageRoutes>
        <Toaster position="bottom-center" layout="compact" className="house-toaster" />
      </BrowserRouter>
    </SessionProvider>
  );
}

function Lazy({ page }: { page: ReactNode }) {
  return <Suspense fallback={<PageFallback />}>{page}</Suspense>;
}
