import { useState } from "react";
import { AgentWorkspace } from "@/house/assistant/agent-workspace";
import { num } from "@/house/format";

export default function WorkspaceSample() {
  const [build, setBuild] = useState(14);
  const [files, setFiles] = useState([
    { path: "views/board.tsx", reviewed: false, diff: "- <h2>Arrivals</h2>\n+ <h2>Next arrivals</h2>" },
    { path: "board.css", reviewed: false, diff: "- gap: var(--space-2);\n+ gap: var(--space-4);" },
  ]);
  return <AgentWorkspace className="mx-auto w-full max-w-4xl"
    run={{ agent: "Studio", title: "Refresh arrivals", plan: [{ key: "a", label: "Update heading" }, { key: "b", label: "Adjust spacing" }, { key: "c", label: "Build preview" }],
      seen: { a: { state: "done" }, b: { state: "done" }, c: { state: build > 14 ? "done" : "running" } }, state: build > 14 ? "done" : "running" }}
    files={files} onReview={(path, reviewed) => setFiles(files.map((file) => file.path === path ? { ...file, reviewed } : file))}
    onRefresh={() => setBuild(build + 1)} preview={
      <div className="space-y-4 bg-surface-sunken p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2"><p className="font-medium">{build > 14 ? "Next arrivals" : "Arrivals"}</p><span className="text-xs text-ink-secondary">Build {num(build)}</span></div>
        <p className="flex justify-between"><span>West Quay</span><span>Platform 2</span></p>
        <p className="flex justify-between"><span>Hill End</span><span>Platform 4</span></p>
      </div>
    } />;
}
