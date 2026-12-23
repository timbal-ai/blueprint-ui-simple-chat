import { addDays, today } from "@/house/format";
import { RetentionGrid } from "@/house/usage/retention-grid";

const names = ["Mara Vela", "Lea Roble", "Noel Orbe", "Iris Nube", "Lino Ríos", "Nina Prado", "Ari Claro", "Leo Roca"];
const members = Array.from({ length: 6 }, (_, week) =>
  names.map((name, i) => ({
    name: `${name} ${String.fromCharCode(65 + week)}.`,
    plan: i % 2 ? "Studio" : "Solo",
    joined: addDays(today(), -49 + week * 7),
    returned: [1, 2, 3, 4, 5, 6].filter((n) => (week * 3 + i + n) % 8 < 8 - n),
  })),
).flat();

export default function Sample() {
  return <RetentionGrid label="Weekly returns" members={members} weeks={6} through={addDays(today(), -1)} className="mx-auto max-w-3xl" />;
}
