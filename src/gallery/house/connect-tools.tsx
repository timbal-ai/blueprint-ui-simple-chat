import { useState } from "react";
import { ConnectTools, type ConnectToolsProps } from "@/house/access/connect-tools";
import { Button } from "@/stacks/ui/button";

const initial: ConnectToolsProps["tools"] = [
  ["Postway", "Dispatch messages", "Track replies", "Forward urgent notes", "Publish arrivals"],
  ["Dayline", "Crew appointments", "Block travel time", "Import visits", "Share changes"],
  ["Leafbox", "Service manuals", "Index diagrams", "Pull revisions", "Follow comments"],
  ["Pinrail", "Route maps", "Sync depots", "Read stops", "Write mileage"],
  ["Shiftpad", "Staff availability", "Read leave", "Match teams", "Update shifts"],
  ["Stockroom", "Spare parts", "Watch inventory", "List requests", "Report shortages"],
].map(([label, sync, ...features], i) => ({
  id: label,
  label,
  sync: `${sync} · updated every fifteen minutes`,
  destination: `inkstone.${label.toLowerCase()}.example`,
  state: i === 1 ? "connected" : i === 2 ? "expired" : "available",
  deferred: i === 4,
  users: ["Nina Vega", "Max Luna", "Rae Chen", "Ola Ryde", "Io Saez", "Rowan Grey"].slice(i),
  scopes: features.map((text, j) => ({
    id: text,
    label: text,
    detail: ["North depot only", "For all dispatchers", "Include the weekend crew"][j],
    enabled: j !== 2,
  })),
}));

export default function ConnectSample() {
  const [tools, setTools] = useState(initial);
  const [done, setDone] = useState(false);
  if (done)
    return (
      <Button variant="outline" onClick={() => setDone(false)}>
        Manage connections
      </Button>
    );
  function change(id: string, scopes?: string[]) {
    const previous = tools.find((tool) => tool.id === id)!;
    setTools((rows) =>
      rows.map((tool) =>
        tool.id === id
          ? {
              ...tool,
              state: scopes ? "connected" : "available",
              scopes: tool.scopes?.map((x) => ({ ...x, enabled: scopes?.includes(x.id) ?? false })),
            }
          : tool,
      ),
    );
    return () => setTools((rows) => rows.map((tool) => (tool.id === id ? previous : tool)));
  }
  return <ConnectTools tools={tools} onFinish={() => setDone(true)} onConnect={change} onDisconnect={change} />;
}
