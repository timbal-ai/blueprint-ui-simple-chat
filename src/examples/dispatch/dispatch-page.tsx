import { useMemo, useState } from "react";

import { MapListScreen } from "@/archetypes/map-list";
import { FilterBar } from "@/blocks/filter-bar/filter-bar";
import type { Place } from "@/blocks/place-map/place";
import { PlaceList } from "@/blocks/place-map/place-list";
import { PlaceMap } from "@/blocks/place-map/place-map";
import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/ui/button";
import { Route } from "@/ui/icons";
import { toast } from "@/ui/toast-store";
import type { Tone } from "@/ui/tone";

type StopStatus = "delivered" | "next" | "pending" | "late" | "failed";

interface Stop extends Place {
  status: StopStatus;
  window: string;
  driver: string;
}

const STATUS: Record<StopStatus, { label: string; tone: Tone }> = {
  delivered: { label: "Delivered", tone: "success" },
  next: { label: "Next", tone: "warning" },
  pending: { label: "Pending", tone: "info" },
  late: { label: "Late", tone: "danger" },
  failed: { label: "Not delivered", tone: "neutral" },
};

const ROWS: [string, string, number, number, StopStatus, string, string][] = [
  ["Farmacia Sol", "Calle Mayor 12", 40.4159, -3.7074, "delivered", "09:00 – 09:30", "Marta"],
  ["Café Comercial", "Glorieta de Bilbao 7", 40.4291, -3.7023, "delivered", "09:30 – 10:00", "Marta"],
  ["Librería Central", "Calle de Fuencarral 78", 40.4265, -3.7009, "delivered", "10:00 – 10:30", "Marta"],
  ["Estudio Lumen", "Calle de Hortaleza 63", 40.4243, -3.6985, "next", "10:30 – 11:00", "Marta"],
  ["Taller Ribera", "Paseo de Recoletos 20", 40.4222, -3.6921, "pending", "11:00 – 11:30", "Marta"],
  ["Clínica Retiro", "Calle de Alcalá 96", 40.4226, -3.6789, "pending", "11:30 – 12:00", "Marta"],
  ["Óptica Goya", "Calle de Goya 43", 40.4246, -3.6802, "late", "09:30 – 10:00", "Iván"],
  ["Mercado Chamberí", "Calle de Alonso Cano 10", 40.4374, -3.7001, "pending", "11:00 – 11:30", "Iván"],
  ["Hotel Castellana", "Paseo de la Castellana 57", 40.4391, -3.6902, "pending", "11:30 – 12:00", "Iván"],
  ["Gimnasio Norte", "Calle de Orense 16", 40.4498, -3.6949, "failed", "09:00 – 09:30", "Iván"],
];

const STOPS: Stop[] = ROWS.map(([label, detail, lat, lng, status, window, driver], index) => ({
  id: `stop-${index + 1}`,
  label,
  detail,
  lat,
  lng,
  tone: STATUS[status].tone,
  status,
  window,
  driver,
}));

const DRIVERS = [...new Set(STOPS.map((stop) => stop.driver))];

/**
 * Dispatch: today's deliveries by where they are. The list and the map share
 * one selection, a late stop is red in both, and the filters narrow both.
 *
 * @job        see where today's stops are and which ones need a call
 * @archetype  map-list
 * @why        a stop is found by its place on the route, so the map is the screen, not a tab of it
 */
export default function DispatchPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string[]>([]);
  const [driver, setDriver] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>("stop-4");

  const stops = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return STOPS.filter(
      (stop) =>
        (status.length === 0 || status.includes(stop.status)) &&
        (driver.length === 0 || driver.includes(stop.driver)) &&
        (!needle || `${stop.label} ${stop.detail}`.toLowerCase().includes(needle)),
    );
  }, [query, status, driver]);

  // One driver picked: draw the order they visit their stops in.
  const route = driver.length === 1 ? stops.map((stop) => [stop.lat, stop.lng] as [number, number]) : undefined;
  const late = STOPS.filter((stop) => stop.status === "late").length;
  const done = STOPS.filter((stop) => stop.status === "delivered").length;
  const clear = () => {
    setQuery("");
    setStatus([]);
    setDriver([]);
  };

  return (
    <>
      <ScreenHeader
        description={`Demo data · ${done} of ${STOPS.length} delivered · ${late} late`}
        actions={
          <Button onClick={() => toast({ title: "Routes recalculated" })}>
            <Route />
            <span className="max-sm:hidden">Optimize routes</span>
          </Button>
        }
      />
      <MapListScreen
        toolbar={
          <FilterBar
            search={{ value: query, onChange: setQuery, placeholder: "Search stops" }}
            filters={[
              {
                id: "status",
                label: "Status",
                multiple: true,
                value: status,
                onChange: setStatus,
                options: (Object.keys(STATUS) as StopStatus[]).map((key) => ({ value: key, label: STATUS[key].label, count: STOPS.filter((stop) => stop.status === key).length })),
              },
              { id: "driver", label: "Driver", value: driver, onChange: setDriver, options: DRIVERS.map((name) => ({ value: name, label: name })) },
            ]}
            onClear={clear}
          />
        }
        list={
          <PlaceList
            label="Stops"
            places={stops}
            selectedId={selected}
            onSelect={setSelected}
            renderMeta={(place) => (place as Stop).window.slice(0, 5)}
            empty={{ title: "No stops match", action: <Button size="sm" onClick={clear}>Clear filters</Button> }}
          />
        }
        map={
          <PlaceMap
            label="Today's stops"
            places={stops}
            selectedId={selected}
            onSelect={setSelected}
            route={route}
            renderPopup={(place) => {
              const stop = place as Stop;
              return (
                <div className="flex flex-col gap-0.5 text-sm">
                  <span className="font-medium text-ink">{stop.label}</span>
                  <span className="text-ink-secondary">{stop.detail}</span>
                  <span className="text-ink-tertiary">
                    {STATUS[stop.status].label} · {stop.window} · {stop.driver}
                  </span>
                </div>
              );
            }}
          />
        }
      />
    </>
  );
}
