import { readFileSync } from "node:fs";
import path from "node:path";
import { timbalReactLocalDev } from "@timbal-ai/timbal-react/vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

import { projectPage } from "./vite.page";
import { stacksSources } from "./vite.stacks";

const root = path.resolve(__dirname);
const reactRoot = path.join(root, "node_modules/react");
const reactDomRoot = path.join(root, "node_modules/react-dom");
const assistantUiRoot = path.join(root, "node_modules/@assistant-ui/react");

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const port = parseInt(env.VITE_APP_PORT ? env.VITE_APP_PORT : "5173");
  // The dev and preview servers answer this machine only. A host that must reach them over the network says so: `DEV_HOST=0.0.0.0`.
  const host = process.env.DEV_HOST || "localhost";
  const showcase = env.VITE_SHOWCASE === "1";
  return {
    // `stacksSources` goes first: it tells Tailwind which base files to scan before Tailwind reads the stylesheet.
    plugins: [
      stacksSources(root, showcase), projectPage(root, env.VITE_APP_TITLE), timbalReactLocalDev(), react(), tailwindcss(),
      {
        name: "maplibre-notice",
        apply: "build",
        generateBundle(_, bundle) {
          const hasMap = Object.values(bundle).some((asset) =>
            asset.type === "chunk" && asset.moduleIds.some((id) => id.includes("/maplibre-gl/")),
          );
          if (hasMap) {
            const source = readFileSync(path.join(root, "node_modules/maplibre-gl/LICENSE.txt"));
            this.emitFile({ type: "asset", fileName: "licenses/maplibre-gl.txt", source });
          }
        },
      },
    ],
    server: {
      host,
      port,
      allowedHosts: [".timbal.ai"],
      watch: {
        ignored: ["**/.nfs*"],
      },
      proxy: {
        "/api": {
          target:
            env.VITE_API_PROXY_TARGET ||
            (process.env.TIMBAL_START_API_PORT
              ? `http://localhost:${process.env.TIMBAL_START_API_PORT}`
              : "http://localhost:3000"),
          changeOrigin: true,
          configure: (proxy) => {
            proxy.on("proxyReq", (proxyReq, req) => {
              if (req.headers.host) {
                proxyReq.setHeader("x-forwarded-host", req.headers.host);
              }
            });
          },
        },
      },
    },
    preview: {
      host,
      port,
    },
    resolve: {
      // `file:../timbal-react` installs nested copies — force one React.
      dedupe: ["react", "react-dom", "react/jsx-runtime", "@assistant-ui/react"],
      alias: [
        // The showcase has no agent to call: its voice session is drawn (`src/gallery/voice-session.ts`), so the call can be seen without one.
        ...(showcase && env.VITE_DATA === "stand-in" ? [{ find: "@timbal-ai/timbal-sdk/voice/livekit", replacement: path.join(root, "src/gallery/voice-session.ts") }] : []),
        { find: "@", replacement: path.join(root, "src") },
        // The runtime's MarkdownText enables `$…$` inline TeX by default, which
        // turns "$26,450 … $399/mo" into a formula. This stand-in keeps `$$`
        // blocks and `\(…\)` and switches single-dollar math off.
        { find: /^remark-math$/, replacement: path.join(root, "src/lib/remark-math.ts") },
        { find: /^react$/, replacement: reactRoot },
        { find: /^react-dom$/, replacement: reactDomRoot },
        { find: "react/jsx-runtime", replacement: path.join(reactRoot, "jsx-runtime.js") },
        { find: "react/jsx-dev-runtime", replacement: path.join(reactRoot, "jsx-dev-runtime.js") },
        { find: "@assistant-ui/react", replacement: assistantUiRoot },
      ],
    },
    optimizeDeps: {
      include: ["react", "react-dom", "@assistant-ui/react"],
    },
    build: {
      chunkSizeWarningLimit: 1500,
      rollupOptions: {
        output: {
          manualChunks: {
            runtime: ["@timbal-ai/timbal-react"],
          },
        },
      },
    },
  };
});
