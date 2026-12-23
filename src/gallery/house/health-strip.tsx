import { useState } from "react";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import type { DottedMapOutline } from "@/house/figures/dotted-map";
import { HealthStrip, type Connector } from "@/house/reliability/health-strip";

// Sketch for the sample, not geographic data.
const world: DottedMapOutline = {
  frame: { west: -175, east: 180, south: -58, north: 80 },
  shapes: [
    [[-168,65],[-150,71],[-115,69],[-94,73],[-81,61],[-62,61],[-53,50],[-74,43],[-83,25],[-91,30],[-88,16],[-77,9],[-83,7],[-104,20],[-124,39],[-129,55],[-146,61],[-166,54],[-168,65]],
    [[-80,10],[-69,12],[-50,2],[-34,-7],[-45,-24],[-56,-37],[-68,-55],[-75,-49],[-71,-22],[-82,-5],[-80,10]],
    [[-72,78],[-18,79],[-28,68],[-45,60],[-72,78]],
    [[-17,15],[-7,36],[11,37],[34,31],[44,12],[52,12],[42,-5],[39,-18],[30,-34],[18,-35],[12,-10],[10,4],[-11,5],[-17,15]],
    [[-10,36],[-10,44],[3,48],[8,54],[5,60],[21,71],[40,67],[70,74],[107,76],[142,71],[179,64],[161,57],[156,48],[142,54],[130,39],[120,30],[108,8],[97,20],[90,22],[77,7],[68,25],[57,25],[44,13],[33,32],[25,40],[14,45],[2,41],[-10,36]],
    [[112,-22],[130,-12],[138,-16],[144,-10],[154,-26],[146,-39],[130,-32],[115,-35],[112,-22]],
    [[95,5],[120,-4],[140,-5],[125,-10],[106,-7],[95,5]],
    [[130,31],[140,43],[144,42],[137,32],[130,31]],
  ],
};
const now = "2026-12-15T15:00Z";
const sources: Connector[] = ["Copper", "Drift", "Quarry", "Fjord"].map((label, i) => ({
  label, id: label,
  logo: <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-fill font-medium">{label[0]}</span>,
  lastSync: ["2026-12-15T14:50Z", "2026-12-15T11:30Z", "2026-12-15T14:08Z", "2026-12-15T14:55Z"][i],
  due: ["2026-12-15T15:20Z", "2026-12-15T12:00Z", "2026-12-15T14:38Z", "2026-12-15T15:25Z"][i],
  failure: i === 1 ? { since: "2026-12-15T12:00Z", missed: 7, held: 12, message: "The workspace grant expired. Authorize the source again to resume imports." } : undefined,
}));

export default function HealthSample() {
  const [view, pick] = useState("Services");
  const [rows, update] = useState(sources);
  return (
    <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-3">
      <div className="w-48">
        <Select aria-label="Sample" value={view} onValueChange={pick} options={["Services", "Connectors", "Failed sync", "Freshness", "Regions"].map(label => ({ value: label, label }))} />
      </div>
      {view === "Services" && <HealthStrip label="Production" kind="service" rows={["Gateway", "Index", "Events", "Workers", "Exports", "Search", "Login", "Files", "Billing"].map((label,i) => ({
        id: label, label, ms: [64, 72, 310, 59, null, 124, 75, 48, 73][i], target: 200,
      }))} />}
      {view === "Connectors" && <HealthStrip label="Source schedule" kind="source" rows={rows} now={now} />}
      {view === "Failed sync" && <HealthStrip label="Order imports" className="max-w-md" kind="source" rows={[rows[1]]} now={now}
        onReconnect={id => {
          update(rows.map(row => row.id === id ? { ...row, failure: undefined, lastSync: now, due: "2026-12-15T15:30Z" } : row));
          toast.success("Imports resumed");
        }} />}
      {view === "Freshness" && <HealthStrip label="Source freshness" kind="table" now={now} rows={rows.map((row,i) => ({
        id: row.id, label: ["sales.orders", "stock.movements", "web.sessions", "support.cases"][i], updated: row.lastSync, slaMinutes: [30, 60, 30, 15][i],
      }))} />}
      {view === "Regions" && <HealthStrip label="Median response" kind="region" outline={world} rows={[
        { id: "us", label: "Oregon", lng: -120, lat: 44, median: 43, usual: 48, target: 80 },
        { id: "eu", label: "Frankfurt", lng: 9, lat: 50, median: 153, usual: 52, target: 90 },
        { id: "br", label: "São Paulo", lng: -47, lat: -22, median: 68, usual: 66, target: 95 },
        { id: "in", label: "Hyderabad", lng: 78, lat: 17, median: 44, usual: 49, target: 85 },
      ]} />}
    </div>
  );
}
