import { TileMap, type RegionTile } from "@/house/charts/tile-map";

const spain: RegionTile[] = [
  { code: "GA", label: "Galicia", row: 1, column: 1, value: 328 },
  { code: "AS", label: "Asturias", row: 1, column: 2, value: 164 },
  { code: "CB", label: "Cantabria", row: 1, column: 3, value: 105 },
  { code: "PV", label: "País Vasco", row: 1, column: 4, value: 496 },
  { code: "NC", label: "Navarra", row: 1, column: 5, value: 175 },
  { code: "CL", label: "Castilla y León", row: 2, column: 2, value: 346 },
  { code: "RI", label: "La Rioja", row: 2, column: 4, value: 92 },
  { code: "AR", label: "Aragón", row: 2, column: 5, value: 281 },
  { code: "CT", label: "Cataluña", row: 2, column: 6, value: 862 },
  { code: "EX", label: "Extremadura", row: 3, column: 2, value: 128 },
  { code: "MD", label: "Comunidad de Madrid", row: 3, column: 3, value: 925 },
  { code: "CM", label: "Castilla-La Mancha", row: 3, column: 4, value: 243 },
  { code: "VC", label: "Comunitat Valenciana", row: 3, column: 5, value: 672 },
  { code: "IB", label: "Illes Balears", row: 3, column: 7, value: 255 },
  { code: "CN", label: "Canarias", row: 4, column: 1, value: 258 },
  { code: "AN", label: "Andalucía", row: 4, column: 3, value: 783 },
  { code: "MC", label: "Región de Murcia", row: 4, column: 5, value: 192 },
];

export default function TileMapSample() {
  return (
    <div className="grid w-full gap-6">
      <TileMap title="Orders by community" note="Spain · this week" tiles={spain} />
      <TileMap title="Visits by district" note="Villa Azul · today" tiles={[
        { code: "NH", label: "North Hill", row: 1, column: 2, value: 65 },
        { code: "WP", label: "West Park", row: 2, column: 1, value: 148 },
        { code: "OT", label: "Old Town", row: 2, column: 2, value: 265 },
        { code: "ED", label: "East Dock", row: 2, column: 3, value: 73 },
        { code: "SB", label: "South Bank", row: 3, column: 2, value: 186 },
      ]} />
    </div>
  );
}
