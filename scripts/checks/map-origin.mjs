/** Where the product's street map comes from: the one address a picture may ask for outside its own server. */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export function mapOrigin(root) {
  const tiles = process.env.VITE_MAP_TILES || readFileSync(join(root, "src/app/config.ts"), "utf8").match(/tiles:[^\n]*"(https:\/\/[^"]+)"/)?.[1];
  return tiles ? new URL(tiles).origin : null;
}
