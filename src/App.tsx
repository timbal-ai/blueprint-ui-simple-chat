import { lazy, Suspense, type ReactNode } from "react";
import { AuthGuard, SessionProvider } from "@timbal-ai/timbal-react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { isAuthEnabled, isShowcaseEnabled } from "@/config";
import PlaceholderPage from "@/pages/placeholder-page";
import { AppShell } from "@/shell/app-shell";
import NotFoundPage from "@/shell/not-found-page";
import { PageFallback } from "@/shell/page-fallback";
import { WorkspaceProvider } from "@/shell/workspace-provider";
import ChatPage from "@/templates/chat/chat-page";
import { RecentConversations } from "@/templates/chat/recent-conversations";
import { Toaster } from "@/ui/toast";
import { TooltipProvider } from "@/ui/tooltip";

const SettingsPage = lazy(() => import("@/templates/settings/settings-page"));
// The catalogue and the examples: only in a showcase build, never in a product.
const Gallery = isShowcaseEnabled ? lazy(() => import("@/gallery/gallery-routes")) : null;
const Examples = isShowcaseEnabled ? lazy(() => import("@/examples/example-routes")) : null;

/**
 * Every screen is a route under the shell layout: add a page in `src/pages/`,
 * a `<Route>` here and its row in `shell/nav.ts`.
 *
 * Auth is the platform's: `AuthGuard` (no `renderLogin`) sends signed-out
 * users to the Timbal login page and back. `rail` is what the shell lists
 * under its places; drop it when chat is not one of the product's main places.
 */
export default function App() {
  return (
    <SessionProvider enabled={isAuthEnabled}>
      <BrowserRouter>
        <TooltipProvider>
          <Routes>
            <Route
              element={
                <AuthGuard requireAuth enabled={isAuthEnabled}>
                  <WorkspaceProvider>
                    <AppShell rail={<RecentConversations />} />
                  </WorkspaceProvider>
                </AuthGuard>
              }
            >
              <Route index element={<PlaceholderPage />} />
              <Route path="chat" element={<ChatPage />} />
              <Route path="chat/:conversationId" element={<ChatPage />} />
              <Route path="settings" element={<Lazy page={<SettingsPage />} />} />
              <Route path="settings/:section" element={<Lazy page={<SettingsPage />} />} />
              {Gallery ? <Route path="gallery/*" element={<Lazy page={<Gallery />} />} /> : null}
              {Examples ? <Route path="examples/*" element={<Lazy page={<Examples />} />} /> : null}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
          <Toaster />
        </TooltipProvider>
      </BrowserRouter>
    </SessionProvider>
  );
}

function Lazy({ page }: { page: ReactNode }) {
  return <Suspense fallback={<PageFallback />}>{page}</Suspense>;
}
