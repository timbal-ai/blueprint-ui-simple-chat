#!/usr/bin/env node
/**
 * map-path — the streets a vehicle really takes between two or more places, for stand-in data.
 *
 *   bun run map:path "-3.7038,40.4168" "-3.5665,40.4722"          lng,lat in order; prints the path as JSON
 *   bun run map:path --by=foot "…" "…"                            driving (default), cycling or foot
 *
 * A product's own routes come from its API (the planner, the vehicle's GPS). This is only so that an
 * example follows the street map under it instead of crossing buildings. It asks a public OSRM server,
 * one request at a time, when a person or a builder runs it: never from the app. `MAP_ROUTER` changes it.
 */
const args = process.argv.slice(2);
const by = args.find((arg) => arg.startsWith("--by="))?.slice(5) ?? "driving";
const places = args.filter((arg) => !arg.startsWith("--")).map((arg) => arg.split(",").map(Number));
if (places.length < 2 || places.some((pair) => pair.length !== 2 || !pair.every(Number.isFinite) || Math.abs(pair[0]) > 180 || Math.abs(pair[1]) > 85)) {
  console.error('Usage: bun run map:path "lng,lat" "lng,lat" […]');
  process.exit(1);
}
const router = process.env.MAP_ROUTER || "https://router.project-osrm.org";
const answer = await fetch(`${router}/route/v1/${encodeURIComponent(by)}/${places.map((pair) => pair.join(",")).join(";")}?overview=full&geometries=geojson`, { signal: AbortSignal.timeout(20000) })
  .then((response) => response.json())
  .catch((error) => ({ message: error.message }));
const route = answer.routes?.[0];
if (!route) {
  console.error(`No route: ${answer.message ?? answer.code}. Without a router, keep the places as points; never draw a line across the city.`);
  process.exit(1);
}
/** Drop what a map cannot show: points within some 6 m of the line without them (Douglas–Peucker). */
function simplify(line, tolerance = 0.00006) {
  const [a, b] = [line[0], line.at(-1)];
  const squash = Math.cos((a[1] * Math.PI) / 180);
  const [dx, dy] = [(b[0] - a[0]) * squash, b[1] - a[1]];
  const length = Math.hypot(dx, dy);
  let [far, at] = [0, 0];
  for (let index = 1; index < line.length - 1; index++) {
    const [x, y] = [(line[index][0] - a[0]) * squash, line[index][1] - a[1]];
    const off = length ? Math.abs(x * dy - y * dx) / length : Math.hypot(x, y);
    if (off > far) [far, at] = [off, index];
  }
  return far > tolerance ? [...simplify(line.slice(0, at + 1)), ...simplify(line.slice(at)).slice(1)] : [a, b];
}
const path = simplify(route.geometry.coordinates).map((pair) => pair.map((value) => Number(value.toFixed(5))));
// Where each place falls on the path: `stops` in RouteMap.
const stops = places.slice(1, -1).map((place) => path.reduce((best, pair, index) => Math.hypot(pair[0] - place[0], pair[1] - place[1]) < Math.hypot(path[best][0] - place[0], path[best][1] - place[1]) ? index : best, 0));
console.log(JSON.stringify({ km: Number((route.distance / 1000).toFixed(1)), minutes: Math.round(route.duration / 60), stops, path }));
