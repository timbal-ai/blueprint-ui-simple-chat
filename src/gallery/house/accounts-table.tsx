import { AccountsTable } from "@/house/list/accounts-table";
import { addDays, today } from "@/house/format";

const people = ["Ivo Est", "Luz Carr", "Kit Bruno", "Ola Ryde", "Finn Woods", "Ava Marsh"];
const rows = ["River Press", "Inkstone", "Oak Supply", "Blue Finch", "Meadow Studio", "Fern Works", "Slate Yard", "Arbor Paper"].map(
  (name, i) => {
    const score = [94, 79, 87, 57, 42, 73, 89, 48][i];
    const seats = 220 - i * 21;
    const annual = seats * (i < 4 ? 86000 : 52000);
    const renewal = addDays(today(), [78, 43, 129, 18, 35, 91, 142, 59][i]);
    return {
      id: name,
      name,
      plan: i < 4 ? "Agency" : "Studio",
      owner: ["Nina Vega", "Rae Chen", "Jo Vale"][i % 3],
      annual,
      renewal,
      seats,
      used: Math.floor((seats * score) / 100),
      growth: (score - 60) / 200,
      health: score >= 80 ? "Steady" : score >= 50 ? "Review" : "At risk",
      history: Array.from({ length: 8 }, (_, j) => score + (7 - j) * (score < 70 ? 2 : -1)),
      weekly: score / 110,
      notes:
        score < 70 ? "Six unresolved requests · NPS 24. Usage is declining." : "One unresolved request · NPS 62. Usage is climbing.",
      contacts: Array.from({ length: i % 2 ? 2 : 3 }, (_, j) => ({
        name: people[(i + j) % 6],
        role: ["Sponsor", "Buyer", "Lead"][j],
        title: ["Operations", "Procurement", "Marketing"][j],
        touched: addDays(today(), -i - j * 4 - 1),
      })),
      deals: [
        {
          name: i % 2 ? "Annual extension" : "Additional seats",
          cents: i % 2 ? annual : annual / 5,
          stage: i % 2 ? "Terms" : "Scoping",
          progress: i % 2 ? 0.73 : 0.28,
          close: renewal,
        },
      ],
    };
  },
);
export default function RenewalSample() {
  return <AccountsTable title="Annual contracts" rows={rows} initialOpen="Blue Finch" />;
}
