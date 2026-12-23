import type { TableView } from "@/house/list/table-filter";
import { payTotals, type PayLine } from "@/house/record/pay-statement-model";

/** One person's statement in a cleaning company's December run, invented for the shelf's payroll screen. */
export interface Statement {
  id: string;
  name: string;
  role: string;
  hours: number;
  earnings: PayLine[];
  deductions: PayLine[];
  employer: PayLine[];
  previousNet: number;
}

const PEOPLE: [string, string, number, number, number][] = [
  ["Amara Osei", "Site supervisor", 162, 2_480, 0],
  ["Bruno Ferraz", "Cleaner, night team", 151, 1_720, 312],
  ["Chen Wei", "Cleaner", 140, 1_610, 0],
  ["Dalia Haddad", "Window team", 158, 1_890, 96],
  ["Emil Novak", "Cleaner, part time", 92, 1_040, 0],
  ["Farah Iqbal", "Cleaner", 140, 1_610, 0],
  ["Goran Petrov", "Floor care", 166, 1_950, 248],
  ["Hiro Tanaka", "Cleaner, night team", 145, 1_680, 0],
];

const round = (n: number) => Math.round(n * 100) / 100;

export const STATEMENTS: Statement[] = PEOPLE.map(([name, role, hours, base, extra], index) => {
  const earnings: PayLine[] = [
    { id: "base", label: "Base pay", note: `${hours} h`, amount: base },
    ...(extra ? [{ id: "nights", label: "Night and weekend supplement", amount: extra, changed: true }] : []),
  ];
  const gross = base + extra;
  const deductions: PayLine[] = [
    { id: "tax", label: "Income tax", note: "12 %", amount: round(gross * 0.12) },
    { id: "social", label: "Social insurance", note: "6.35 %", amount: round(gross * 0.0635) },
    { id: "pension", label: "Pension", note: "3 %", amount: round(gross * 0.03) },
  ];
  const employer: PayLine[] = [
    { id: "employer-social", label: "Social insurance", note: "23.6 %", amount: round(gross * 0.236) },
    { id: "employer-pension", label: "Pension", note: "3 %", amount: round(gross * 0.03) },
  ];
  const net = payTotals(earnings, deductions).net;
  return { id: `s-${index + 1}`, name, role, hours, earnings, deductions, employer, previousNet: extra ? round(net - extra * 0.8) : net };
});

export const netOf = (statement: Statement) => payTotals(statement.earnings, statement.deductions).net;

export const STATEMENT_VIEWS: TableView<Statement>[] = [
  { id: "all", label: "All" },
  { id: "changed", label: "Changed", match: (statement) => statement.earnings.some((line) => line.changed) },
];

export const changeOf = (statement: Statement) => (netOf(statement) - statement.previousNet) / statement.previousNet;

/** What the list sorts by, by column: the record's page steps through the rows in the same order. */
export const STATEMENT_SORT: Record<string, (statement: Statement) => string | number> = {
  name: (statement) => statement.name,
  hours: (statement) => statement.hours,
  change: changeOf,
  net: netOf,
};

export const STATEMENT_SEARCH = { text: (statement: Statement) => `${statement.name} ${statement.role}` };

export const PAYROLL = "/gallery/screens/payroll";
export const statementPath = (statement: Pick<Statement, "id">) => `${PAYROLL}/${encodeURIComponent(statement.id)}`;
