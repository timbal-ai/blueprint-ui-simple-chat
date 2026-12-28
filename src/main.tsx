import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "@assistant-ui/react-markdown/styles/dot.css";
import "katex/dist/katex.min.css";

import "./index.css";
import { config } from "@/app/config";
import { applyLook } from "@/house/look";
import { AppBoundary } from "@/shell/error-boundary";
import App from "./App.tsx";

// A session handed over by message is taken only from the frame this app is embedded in. The runtime's own
// listener checks no sender, so this one, registered first and in the capture phase, stops any other.
window.addEventListener(
  "message",
  (event) => {
    if ((event.data as { type?: unknown } | null)?.type !== "timbal:auth") return;
    if (window.parent === window || event.source !== window.parent) event.stopImmediatePropagation();
  },
  true,
);

// The platform preview drives history from its own toolbar: only the embedding frame may.
window.addEventListener("message", (event) => {
  if (window.parent === window || event.source !== window.parent) return;
  if (event.data?.action !== "navigate") return;
  if (event.data.direction === "back") window.history.go(-1);
  else if (event.data.direction === "forward") window.history.go(1);
});

// The look and the density are read by the stylesheets.
applyLook(config.look);
// The page speaks the config's language (the build also writes it into index.html, `vite.page.ts`).
document.documentElement.lang = config.locale;
document.documentElement.dataset.density = config.density;

// With no API, `/api` is answered in the browser; the stand-in's code and data load only then, and the shelf's examples' only in a showcase build.
// Compared on `import.meta.env` itself, not `config.data`: only a literal lets the build drop the stand-in.
const ready =
  import.meta.env.VITE_DATA === "stand-in"
    ? Promise.all([
        import("@/house/stand-in/stand-in"),
        import("@/domain/stand-in"),
        import.meta.env.VITE_SHOWCASE === "1" ? import("@/gallery/stand-in").then((module) => module.GALLERY_STAND_IN) : [],
      ]).then(([{ installStandIn }, { STAND_IN }, gallery]) => installStandIn([...gallery, ...STAND_IN]))
    : Promise.resolve();

void ready.then(() =>
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <AppBoundary>
        <App />
      </AppBoundary>
    </StrictMode>,
  ),
);
