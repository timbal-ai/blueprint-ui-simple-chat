import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "@assistant-ui/react-markdown/styles/dot.css";
import "katex/dist/katex.min.css";

import "./index.css";
import App from "./App.tsx";

// The platform preview drives history from its own toolbar.
window.addEventListener("message", (event) => {
  if (event.data?.action !== "navigate") return;
  if (event.data.direction === "back") window.history.go(-1);
  else if (event.data.direction === "forward") window.history.go(1);
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
