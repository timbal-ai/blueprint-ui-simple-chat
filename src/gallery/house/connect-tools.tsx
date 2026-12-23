import { useState } from "react";
import { ConnectTools, type ConnectToolsProps } from "@/house/access/connect-tools";
import { Button } from "@/stacks/ui/button";

const initial: ConnectToolsProps["tools"] = [
  { id: "time", label: "Dayline", sync: "Visits and availability", state: "connected" },
  { id: "docs", label: "Leafbox", sync: "Shared manuals and diagrams", state: "expired" },
  { id: "team", label: "Postway", sync: "Team channels and mentions", state: "available" },
];

export default function ConnectSample() {
  const [tools, setTools] = useState(initial);
  const [done, setDone] = useState(false);
  if (done) return <Button variant="outline" onClick={() => setDone(false)}>Manage connections</Button>;
  return <ConnectTools tools={tools} onFinish={() => setDone(true)} onConnect={(id) => {
    const previous = tools.find((tool) => tool.id === id)!;
    setTools((rows) => rows.map((tool) => tool.id === id ? { ...tool, state: "connected" } : tool));
    return () => setTools((rows) => rows.map((tool) => tool.id === id ? previous : tool));
  }} />;
}
