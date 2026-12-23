import type { MetricTrend } from "@/house/figures/metric-strip";
import { addDays, calendarDay, dayMonth, dayMonthYear, money, moneyShort, pct, time, today } from "@/house/format";
import type { ActivityEvent } from "@/house/record/activity-timeline-model";

import { say } from "./orders-data";

/** A van out on a visit, at town level: a home page never needs the address. */
export interface HomeVan {
  id: string;
  town: string;
  what: string;
  since: string;
  lng: number;
  lat: number;
}

/** What an invented maintenance company's home reads in one go, for the shelf's home screen. */
export interface HomeDay {
  /** Visits closed since the person last looked. */
  closed: number;
  engineers: { free: number; total: number };
  openJobs: { count: number; late: number };
  onTime: number;
  /** Billed on each working day of the month so far; `null` is a day not posted yet. */
  billed: { days: string[]; values: (number | null)[] };
  vans: HomeVan[];
  events: ActivityEvent[];
}

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

export function homeDay(): HomeDay {
  const days = Array.from({ length: 24 }, (_, index) => addDays(today(), index - 23)).filter((date) => ![0, 6].includes(calendarDay(date).getUTCDay()));
  return {
    closed: 5,
    engineers: { free: 3, total: 14 },
    openJobs: { count: 38, late: 4 },
    onTime: 0.94,
    billed: { days, values: days.map((_, index) => (index === days.length - 1 ? null : 5_200 + ((index * 1_370) % 3_900) + index * 90)) },
    vans: [
      { id: "v4", town: "Valencia", what: say("Revisión de caldera", "Boiler service"), since: ago(18), lng: -0.38, lat: 39.47 },
      { id: "v2", town: "Madrid", what: say("Puertas cortafuegos", "Fire doors"), since: ago(65), lng: -3.7, lat: 40.42 },
      { id: "v7", town: "Zaragoza", what: say("Luces de emergencia", "Emergency lighting"), since: ago(82), lng: -0.89, lat: 41.65 },
      { id: "v1", town: "Girona", what: say("Avería de ascensor", "Lift fault"), since: ago(104), lng: 2.82, lat: 41.98 },
    ],
    events: [
      { id: "e1", at: ago(12), title: say("Visita cerrada en Planta Ribera", "Visit closed at Riverside plant"), body: say("Dos fotos y la firma del cliente", "Two photos and the customer's signature"), who: "Jun Park", kind: "done" },
      { id: "e2", at: ago(41), title: say("Factura F-1182 cobrada", "Invoice INV-1182 paid"), body: money(1_240), kind: "money" },
      { id: "e3", at: ago(96), title: say("Aviso nuevo de Hotel Miramar", "New call-out from Hotel Miramar"), body: say("El ascensor 2 no cierra", "Lift 2 does not close"), kind: "call" },
      { id: "e4", at: ago(150), title: say("Presupuesto aceptado", "Quote accepted"), body: say("Contrato de invierno, 12 meses", "Winter contract, 12 months"), who: "Talleres Peña", kind: "file" },
      { id: "e5", at: ago(1_190), title: say("Visita movida al jueves", "Visit moved to Thursday"), who: "Mara Ellison", kind: "change" },
    ],
  };
}

export const billedSoFar = (home: HomeDay) => home.billed.values.reduce<number>((sum, value) => sum + (value ?? 0), 0);

/** The billing's days for the figure's card. There is no earlier month in the data, so it compares with none. */
export function billedTrend({ billed: { days, values } }: HomeDay): MetricTrend {
  return {
    name: say("Facturado", "Billed"),
    title: say("Facturado cada día", "Billed each day"),
    current: { label: `${dayMonth(days[0])} – ${dayMonthYear(days[days.length - 1])}`, values, dates: days.map(dayMonthYear) },
    ticks: days.map(dayMonth),
    format: (amount) => money(amount),
    formatAxis: moneyShort,
    formatPercent: pct,
    missingLabel: say("Sin datos todavía", "Not posted yet"),
  };
}

/** The vans as the corner's map draws them: the last to arrive has the caption. */
export function vanMap(vans: HomeVan[]) {
  const last = [...vans].sort((a, b) => b.since.localeCompare(a.since))[0];
  return {
    points: vans.map(({ id, lng, lat }) => ({ id, lng, lat, live: true })),
    callout: last ? { pointId: last.id, title: last.town, detail: `${last.what} · ${time(last.since)}` } : null,
    label: `${say("Furgonetas de visita", "Vans on a visit")}: ${vans.map((van) => van.town).join(", ")}`,
  };
}
