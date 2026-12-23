import { addDays, today } from "@/house/format";
import type { ActivityEvent } from "@/house/record/activity-timeline";

/*
 * The record examples' data: invented, from two trades that are not a shop,
 * a plant-hire fleet and a maintenance contractor's staff. Dates are counted
 * from today, so "due in 12 days" stays true.
 */

const TODAY = today();
const ago = (days: number) => addDays(TODAY, -days);
const ahead = (days: number) => addDays(TODAY, days);

export type MachineState = "available" | "hired" | "service";

export interface MachineDocument {
  id: string;
  name: string;
  kind: string;
  dated: string;
  /** When it has to be renewed; a document that never lapses has none. */
  expires?: string;
}

export interface MachineSpec {
  id: string;
  label: string;
  /** Null while nobody has filled it in. */
  value: string | null;
}

export interface Attachment {
  id: string;
  /** The option it belongs to ("Bucket") and its value ("600 mm"). */
  option: string;
  size: string;
  dayRate: number;
  weekRate: number | null;
  deposit: number | null;
  vat: boolean;
  tracked: boolean;
  stock: number;
  serial: string;
  fleetNo: string;
  hireWhenOut: boolean;
  shipped: boolean;
  weightKg: number;
}

export interface Machine {
  id: string;
  name: string;
  kind: string;
  depot: string;
  state: MachineState;
  /** On the public hire catalogue. */
  listed: boolean;
  draft: boolean;
  dayRate: number;
  weekRate: number;
  monthRate: number;
  description: string;
  /** The photos' file names; the files are the API's. */
  photos: string[];
  /** The machine's address on the public hire catalogue. */
  slug: string;
  category: string;
  brand: string;
  rateCard: string | null;
  fleets: string[];
  tags: string[];
  documents: MachineDocument[];
  specs: MachineSpec[];
  attachments: Attachment[];
  history: ActivityEvent[];
}

export const DEPOTS = ["Zaragoza", "Huesca", "Teruel", "Logroño"];
export const CATEGORIES = ["Access", "Earthmoving", "Lifting", "Power", "Site transport"];
export const RATE_CARDS = ["Standard 2027", "Trade account", "Long hire"];

const bucket = (id: string, size: string, dayRate: number, stock: number, serial: string, weightKg: number): Attachment => ({
  id,
  option: "Bucket",
  size,
  dayRate,
  weekRate: null,
  deposit: null,
  vat: true,
  tracked: true,
  stock,
  serial,
  fleetNo: `EX12-${id.toUpperCase()}`,
  hireWhenOut: false,
  shipped: true,
  weightKg,
});

export const MACHINES: Machine[] = [
  {
    id: "th-07",
    name: "Telehandler TH-07",
    kind: "Telehandler",
    depot: "Zaragoza",
    state: "available",
    listed: true,
    draft: false,
    dayRate: 185,
    weekRate: 740,
    monthRate: 2590,
    description: "17 m reach, 4 t lift. Forks and a 1 m³ bucket travel with it.",
    photos: ["front.jpg", "side.jpg", "cab.jpg"],
    slug: "telehandler-th-07",
    category: "Lifting",
    brand: "Orbe",
    rateCard: "Standard 2027",
    fleets: ["Lifting"],
    tags: ["TH07"],
    documents: [
      { id: "ce", name: "CE declaration of conformity", kind: "PDF · 2 pages", dated: "2021-03-12" },
      { id: "exam", name: "Thorough examination", kind: "Report · lifting equipment", dated: ago(353), expires: ahead(12) },
      { id: "insurance", name: "Insurance certificate", kind: "PDF · 1 page", dated: ago(80), expires: ahead(285) },
      { id: "manual", name: "Operator manual", kind: "PDF · 164 pages", dated: "2021-03-12" },
    ],
    specs: [
      { id: "height", label: "Lift height", value: "17 m" },
      { id: "capacity", label: "Capacity", value: "4,000 kg" },
      { id: "weight", label: "Operating weight", value: "11,200 kg" },
      { id: "fuel", label: "Fuel", value: "Diesel, stage V" },
      { id: "size", label: "Length, width, height", value: "5.8 × 2.4 × 2.5 m" },
    ],
    attachments: [],
    history: [
      { id: "h1", at: `${ago(2)}T16:40:00Z`, title: "Returned by Obras Cierzo", body: "1,412 hours on the clock. No damage noted." },
      { id: "h2", at: `${ago(24)}T08:10:00Z`, title: "Hired to Obras Cierzo for 3 weeks" },
      { id: "h3", at: `${ago(31)}T11:20:00Z`, title: "Serviced at 1,400 hours", body: "Filters and hydraulic oil changed." },
      { id: "h4", at: `${ago(353)}T09:00:00Z`, title: "Passed its thorough examination" },
      { id: "h5", at: "2021-03-12T10:00:00Z", title: "Bought new" },
    ],
  },
  {
    id: "ex-12",
    name: "Excavator EX-12",
    kind: "Excavator",
    depot: "Huesca",
    state: "service",
    listed: false,
    draft: true,
    dayRate: 210,
    weekRate: 840,
    monthRate: 2940,
    description: "",
    photos: ["front.jpg", "tracks.jpg"],
    slug: "excavator-ex-12",
    category: "Earthmoving",
    brand: "Moncayo",
    rateCard: null,
    fleets: ["Earthmoving"],
    tags: ["EX12"],
    documents: [{ id: "ce", name: "CE declaration of conformity", kind: "PDF · 2 pages", dated: "2023-06-02" }],
    specs: [
      { id: "weight", label: "Operating weight", value: "12,400 kg" },
      { id: "depth", label: "Dig depth", value: "5.6 m" },
      { id: "engine", label: "Engine", value: null },
      { id: "stage", label: "Emission stage", value: null },
    ],
    attachments: [
      bucket("b300", "300 mm", 18, 2, "BK-300-0177", 95),
      bucket("b600", "600 mm", 22, 3, "BK-600-0193", 140),
      bucket("b900", "900 mm", 25, 1, "BK-900-0062", 185),
      { ...bucket("hb200", "HB-200", 65, 1, "HM-200-0011", 410), option: "Hammer", deposit: 300, hireWhenOut: true },
    ],
    history: [
      { id: "h1", at: `${ago(1)}T07:30:00Z`, title: "In the workshop for its 2,000-hour service" },
      { id: "h2", at: "2023-06-02T10:00:00Z", title: "Bought new" },
    ],
  },
];

export interface Certificate {
  id: string;
  name: string;
  issuer: string;
  expires: string;
}

export interface Payslip {
  id: string;
  month: string;
  net: number;
  gross: number;
  /** Sent to the payroll office, or held for a person to review. */
  state: "sent" | "review";
  lines: { id: string; label: string; detail?: string; amount: number }[];
}

export interface PersonDocument {
  id: string;
  name: string;
  kind: string;
  dated: string;
  sizeKb?: number;
}

export interface Absence {
  id: string;
  kind: string;
  from: string;
  to: string;
  state: "approved" | "waiting";
}

export interface Person {
  id: string;
  name: string;
  role: string;
  team: string;
  site: string;
  since: string;
  /** The day a fixed-term contract ends. */
  ends?: string;
  /** On the rota for night and weekend call-outs. */
  onCall: boolean;
  email: string;
  phone: string;
  language: string;
  contract: { type: string; hours: string; payGroup: string };
  manager?: { id: string; name: string; role: string };
  /** The day a holiday or a leave starts, while one is booked. */
  away?: { from: string; to: string; reason: string };
  holiday: { left: number; of: number };
  notes: string | null;
  certificates: Certificate[];
  documents: PersonDocument[];
  absences: Absence[];
  payslips: Payslip[];
  /** The people who report to this one. */
  reports: { id: string; name: string; role: string }[];
  history: ActivityEvent[];
}

// One id per calendar month even around February and the end of a long month.
const payMonth = (offset: number) => {
  const date = new Date(`${TODAY.slice(0, 7)}-01T12:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() - offset);
  return date.toISOString().slice(0, 7);
};

const slip = (month: string, gross: number, net: number, state: Payslip["state"] = "sent"): Payslip => ({
  id: month,
  month,
  gross,
  net,
  state,
  lines: [
    { id: "base", label: "Base pay", amount: gross - 310 },
    { id: "callout", label: "Call-out bonus", detail: "4 nights", amount: 220 },
    { id: "tools", label: "Tool allowance", amount: 90 },
    { id: "tax", label: "Income tax", detail: "14.8 %", amount: -Math.round(gross * 0.148) },
    { id: "social", label: "Social security", amount: -(gross - net - Math.round(gross * 0.148)) },
  ],
});

export const PEOPLE: Person[] = [
  {
    id: "p-014",
    name: "Lucía Ferrer Ibáñez",
    role: "Refrigeration team lead",
    team: "Cold-room maintenance",
    site: "Huesca",
    since: "2014-03-27",
    onCall: true,
    email: "lucia.ferrer@frio-norte.example",
    phone: "+34 600 000 214",
    language: "Spanish",
    contract: { type: "Permanent", hours: "40 a week", payGroup: "Team leads A" },
    manager: { id: "p-001", name: "Elena Ruiz Gil", role: "Operations" },
    away: { from: ahead(4), to: ahead(15), reason: "Holiday" },
    holiday: { left: 15, of: 23 },
    notes: null,
    certificates: [
      { id: "fgas", name: "F-gas handling", issuer: "Category I", expires: ahead(1004) },
      { id: "height", name: "Working at height", issuer: "Refresher every 3 years", expires: ahead(490) },
      { id: "forklift", name: "Forklift operator", issuer: "Counterbalance", expires: ahead(26) },
      { id: "aid", name: "First aid at work", issuer: "Red Cross course", expires: ago(9) },
    ],
    documents: [
      { id: "d1", name: "Employment contract", kind: "Contract", dated: "2014-03-27", sizeKb: 1304 },
      { id: "d2", name: "Annual health check", kind: "Health check", dated: ago(270), sizeKb: 1445 },
      { id: "d3", name: "F-gas handling certificate", kind: "Training", dated: ago(91), sizeKb: 838 },
      { id: "d4", name: "Job risk training", kind: "Training", dated: "2014-04-03", sizeKb: 769 },
    ],
    absences: [
      { id: "a1", kind: "Holiday", from: ahead(4), to: ahead(15), state: "approved" },
      { id: "a2", kind: "Personal day", from: ahead(44), to: ahead(44), state: "waiting" },
    ],
    payslips: [
      slip(payMonth(0), 3348, 2612.4, "review"),
      slip(payMonth(1), 3310, 2584.15),
      slip(payMonth(2), 3402, 2651.8),
      slip(payMonth(3), 3290, 2570.3),
      slip(payMonth(4), 3290, 2570.3),
      slip(payMonth(5), 3310, 2584.15),
    ],
    reports: [
      { id: "p-003", name: "Marcos Vidal Soler", role: "Refrigeration technician" },
      { id: "p-021", name: "Nerea Lasheras Gil", role: "Refrigeration technician" },
      { id: "p-022", name: "Óscar Pueyo Marín", role: "Refrigeration technician" },
      { id: "p-023", name: "Irene Castán Royo", role: "Apprentice technician" },
      { id: "p-024", name: "Pablo Sesé Lacasa", role: "Refrigeration technician" },
      { id: "p-025", name: "Marta Abadía Pérez", role: "Refrigeration technician" },
      { id: "p-026", name: "Jorge Escar Bielsa", role: "Electrician" },
      { id: "p-027", name: "Ana Lafuente Ortas", role: "Refrigeration technician" },
      { id: "p-028", name: "Raúl Mur Ascaso", role: "Apprentice technician" },
      { id: "p-029", name: "Sara Bescós Torres", role: "Refrigeration technician" },
      { id: "p-030", name: "Daniel Lozano García", role: "Electrician" },
    ],
    history: [
      { id: "h1", at: `${ago(40)}T09:00:00Z`, title: "Salary review", body: "Moved to pay group Team leads A." },
      { id: "h2", at: `${ago(410)}T09:00:00Z`, title: "Made team lead in Huesca" },
      { id: "h3", at: "2019-05-10T09:00:00Z", title: "Moved from Zaragoza to Huesca" },
      { id: "h4", at: "2014-03-27T09:00:00Z", title: "Joined as a refrigeration technician" },
    ],
  },
  {
    id: "p-015",
    name: "Iker Beltrán Sanz",
    role: "Apprentice technician",
    team: "Cold-room maintenance",
    site: "Teruel",
    since: ago(5),
    ends: ahead(360),
    onCall: false,
    email: "iker.beltran@frio-norte.example",
    phone: "+34 600 000 215",
    language: "Spanish",
    contract: { type: "Apprenticeship", hours: "30 a week", payGroup: "Apprentices" },
    manager: { id: "p-014", name: "Lucía Ferrer Ibáñez", role: "Refrigeration team lead" },
    holiday: { left: 23, of: 23 },
    notes: null,
    certificates: [],
    documents: [],
    absences: [],
    payslips: [],
    reports: [],
    history: [],
  },
  {
    id: "p-003",
    name: "Marcos Vidal Soler",
    role: "Refrigeration technician",
    team: "Cold-room maintenance",
    site: "Huesca",
    since: "2014-09-01",
    onCall: true,
    email: "marcos.vidal@frio-norte.example",
    phone: "+34 600 000 203",
    language: "Spanish",
    contract: { type: "Permanent", hours: "40 a week", payGroup: "Leads A" },
    manager: { id: "p-014", name: "Lucía Ferrer Ibáñez", role: "Refrigeration team lead" },
    holiday: { left: 4, of: 25 },
    notes: "Holds the keys to the Huesca store.",
    certificates: [{ id: "fgas", name: "F-gas handling", issuer: "Category I", expires: ahead(600) }],
    documents: [],
    absences: [],
    payslips: [slip(payMonth(0), 3120, 2490.6)],
    reports: [],
    history: [{ id: "h1", at: "2014-09-01T09:00:00Z", title: "Joined as a refrigeration technician" }],
  },
];

// Every manager and report link in this specimen has a corresponding read.
const lead = PEOPLE[0];
const supervisor = { id: lead.id, name: lead.name, role: lead.role };
for (const member of [lead.manager, ...lead.reports]) {
  if (!member || PEOPLE.some((person) => person.id === member.id)) continue;
  const manages = member.id === lead.manager?.id;
  PEOPLE.push({
    ...member,
    team: manages ? "Operations" : lead.team,
    site: lead.site,
    since: ago(570),
    onCall: false,
    email: `${member.id}@frio-norte.example`,
    phone: "Office extension " + member.id.slice(2),
    language: "Spanish",
    contract: { type: "Permanent", hours: "40 a week", payGroup: manages ? "Operations" : "Field" },
    manager: manages ? undefined : supervisor,
    holiday: { left: 12, of: 23 },
    notes: null,
    certificates: [],
    documents: [],
    absences: [],
    payslips: [],
    reports: manages ? [supervisor] : [],
    history: [],
  });
}
