import { addDays } from "@/house/format";
import { RetentionGrid } from "@/house/usage/retention-grid";

const names = [
  "Mara",
  "Lea",
  "Noel",
  "Iris",
  "Lino",
  "Nina",
  "Ari",
  "Leo",
  "Vera",
  "Nico",
  "Ines",
  "Teo",
  "Luz",
  "Gael",
  "Clio",
  "Rita",
  "Saul",
  "Elia",
  "Ciro",
  "Dara",
  "Cora",
  "Oli",
  "Biel",
  "Uri",
  "Lena",
  "Nora",
  "Eli",
  "Pia",
  "Ivo",
  "Carla",
  "Max",
  "Luca",
  "Dani",
  "Ana",
  "Pau",
  "Pol",
  "Sia",
  "Milo",
  "Ona",
  "Mia",
  "Lara",
  "Raul",
  "Berta",
];
const members = [39, 35, 43, 37].flatMap((size, j) =>
  names.slice(0, size).map((name, i) => ({
    name: `${name} ${["Vega", "Mora", "Roca", "Serra", "Loza"][(i + j) % 5]}`,
    plan: i < 12 ? "Plus" : i < 25 ? "Core" : "Lite",
    joined: addDays(["2026-08-01", "2026-09-01", "2026-10-01", "2026-11-01"][j], (i * 11) % 30),
    returned: [1, 2, 3, 4, 5].filter((n) => (i * 7 + j * 3 + n) % size < size * (0.755 - 0.106 * n + 0.024 * j)),
  })),
);
export default function Sample() {
  return (
    <RetentionGrid
      label="Weekly activity by intake month"
      monthly
      initialCell="2026-10-01/4"
      members={members}
      weeks={5}
      through="2026-12-13"
    />
  );
}
