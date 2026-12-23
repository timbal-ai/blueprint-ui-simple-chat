import { useState } from "react";
import { ResultButton } from "@/house/menu/result-button";
import { toast } from "@/house/controls/toast";

export default function Sample() {
  const [name, setName] = useState("East coast deliveries");
  return <div className="mx-auto w-full max-w-xs space-y-3">
    <div className="flex items-center justify-between gap-2">
      <p className="min-w-0 text-heading font-medium wrap-anywhere">{name}</p>
      <ResultButton secondary label="Copy name" working="Copying…" done="Copied" onRun={() => navigator.clipboard.writeText(name)} />
    </div>
      <ResultButton label="Rename view" field={{ label: "View name", initial: name }} done="Saved" onRun={next => {
        setName(next);
        toast.success("View renamed", { action: { label: "Undo", onClick: () => setName(name) } });
      }} />
  </div>;
}
