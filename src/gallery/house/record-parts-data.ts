import { money, num } from "@/house/format";
import type { ActivityEvent } from "@/house/record/activity-timeline-model";
import type { DocumentRow } from "@/house/record/document-list-model";
import { sumLines, type PayLine } from "@/house/record/pay-statement-model";

import { RECORD_STATES } from "../sample-states";

/** The day the record samples count from. */
export const TODAY = "2026-12-21";

/** One technician's documents: an expired certificate, a licence near its end, a form still to sign. */
export const DOCUMENTS: DocumentRow[] = [
  { id: "contract", name: "Employment contract", kind: "Contract", updated: "2024-03-04" },
  { id: "forklift", name: "Forklift licence", kind: "Licence", updated: "2022-01-12", expires: "2027-01-09" },
  { id: "f-gas", name: "Refrigerant handling certificate", kind: "Certificate", updated: "2021-11-30", expires: "2026-12-03" },
  { id: "medical", name: "Occupational health check", kind: "Medical", updated: "2026-02-17", expires: "2027-02-17" },
  { id: "ppe", name: "Protective equipment handover", kind: "Form", updated: "2026-12-18", state: RECORD_STATES.unsigned },
];

/** The same technician's December payslip, in the shape of a Spanish one: no year to date. */
export const EARNINGS: PayLine[] = [
  { id: "base", label: "Base salary", amount: 1_640 },
  { id: "seniority", label: "Seniority", note: "2 three-year terms", amount: 98.4 },
  { id: "night", label: "Night bonus", note: `6 nights × ${money(18, true)}`, amount: 108, changed: true },
  { id: "oncall", label: "On-call cover", note: `2 weekends × ${money(95, true)}`, amount: 190 },
  { id: "overtime", label: "Overtime", note: `4 h × ${money(16.4, true)}`, amount: 65.6, changed: true },
];

// The sample's illustrative rates all use the same base.
const gross = sumLines(EARNINGS);
const share = (rate: number) => ({ note: `${num(rate, 2)} %`, amount: Math.round(gross * rate) / 100 });

export const DEDUCTIONS: PayLine[] = [
  { id: "common", label: "Common contingencies", ...share(4.7) },
  { id: "unemployment", label: "Unemployment", ...share(1.55) },
  { id: "training", label: "Vocational training", ...share(0.1) },
  { id: "mei", label: "Intergenerational equity", ...share(0.13) },
  { id: "irpf", label: "Income tax (IRPF)", ...share(14.2) },
];

export const EMPLOYER: PayLine[] = [
  { id: "employer-common", label: "Common contingencies", ...share(23.6) },
  { id: "employer-unemployment", label: "Unemployment", ...share(5.5) },
  { id: "employer-other", label: "Accidents, training and wage guarantee", ...share(2.47) },
];

const at = (day: string, clock?: string) => (clock ? `${day}T${clock}:00` : day);

/** Newest first. */
export const EVENTS: ActivityEvent[] = [
  { id: "e7", at: at("2026-12-21", "09:12"), kind: "alert", title: "Refrigerant certificate expired", body: "Renewal course not booked yet", state: RECORD_STATES.expired },
  { id: "e6", at: at("2026-12-18", "16:40"), kind: "file", title: "Protective equipment handed over", who: "Ana Ruiz", files: [{ name: "ppe-handover.pdf", meta: "180 KB" }] },
  { id: "e5", at: at("2026-12-18", "08:05"), kind: "change", title: "Moved to the night rota", who: "Luis Mora", body: "From 4 January" },
  { id: "e4", at: at("2026-12-02", "11:30"), kind: "note", title: "Note", who: "Ana Ruiz", body: "Asked for the March course in the north depot; confirm the date with training." },
  { id: "e3", at: at("2026-11-30"), kind: "money", title: "November pay sent", body: `${money(1_742.17, true)} net`, state: RECORD_STATES.paid },
  { id: "e2", at: at("2026-06-01"), kind: "done", title: "Probation passed", who: "Luis Mora" },
  { id: "e1", at: at("2024-03-04"), kind: "done", title: "Joined as maintenance technician", body: "North depot" },
];
