import { collection, reply, route, type StandInRoute } from "@/house/stand-in/stand-in";
import { recording } from "@/house/stand-in/recording";
import { periodFromParam } from "@/house/time/period";

import { speech } from "./house/talk-data";
import { JOB_FIGURE_BOUNDS, JOBS, jobFiguresFor } from "./screens/jobs-data";
import { MACHINES, PEOPLE } from "./screens/record-data";
import { VISIT_LOG } from "./screens/visit-report-data";
import { PURCHASES } from "./screens/approvals-data";
import { SHIFTS } from "./screens/cover-data";
import { JOINERS } from "./screens/joiners-data";
import { STATEMENTS } from "./screens/payroll-data";
import { TECHNICIAN } from "./screens/technician-data";
import { ORDERS } from "./screens/orders-data";
import { CONTACTS, DEALS } from "./screens/sales-data";
import { VISITS } from "./screens/visits-data";

/** What the shelf's whole-screen examples read, answered in the browser in a showcase build with no API. */
export const GALLERY_STAND_IN: StandInRoute[] = [
  // The shelf's API also takes voice calls, so the copilot offers the mic; the call itself is drawn (`voice-session.ts`).
  route("GET", "/api/api-spec/json", () => ({ paths: { "/files/upload": { post: {} }, "/runs": { get: {} }, "/workforce/{id}/voice/session": { post: {} } } })),
  route("GET", "/api/gallery/calls/:id/recording", () => recording(speech, 41)),
  // Before the collection, whose `/:id` would take "figures" for an id.
  route("GET", "/api/gallery/jobs/figures", ({ url }) => {
    const period = periodFromParam(`${url.searchParams.get("from")}..${url.searchParams.get("to")}`, [], "", JOB_FIGURE_BOUNDS);
    return period ? jobFiguresFor(period) : reply(400, { error: "The period is outside the data." });
  }),
  ...collection("/api/gallery/jobs", JOBS),
  ...collection("/api/gallery/orders", ORDERS),
  ...collection("/api/gallery/visits", VISITS),
  ...collection("/api/gallery/machines", MACHINES),
  ...collection("/api/gallery/people", PEOPLE),
  route("GET", "/api/gallery/visit-log", () => VISIT_LOG),
  ...collection("/api/gallery/cover", SHIFTS),
  ...collection("/api/gallery/rota", []),
  ...collection("/api/gallery/purchases", PURCHASES),
  ...collection("/api/gallery/technicians", [TECHNICIAN]),
  ...collection("/api/gallery/statements", STATEMENTS),
  ...collection("/api/gallery/runs", []),
  ...collection("/api/gallery/joiners", JOINERS),
  ...collection("/api/gallery/deals", DEALS),
  ...collection("/api/gallery/contacts", CONTACTS),
];
