import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { entries, inspect, resolveEntry, root, search } from "../scripts/catalogue/registry.mjs";
import { stacksRows } from "../scripts/catalogue/rows.mjs";

type Result = { id: string; use: string; preview: string | null };
const ids = (query: string) => search({ query }).items.map(({ id }: Result) => id);

test("the official MCP client negotiates stdio, rejects bad inputs and stays usable", () => {
  const stdout = execFileSync("node", ["scripts/check-design-mcp.mjs"], { cwd: root, encoding: "utf8", timeout: 30000 });
  expect(stdout).toContain("7 tools; stdio and validation passed");
}, 35000);

test("every identity resolves, including collisions, and only three families exist", () => {
  const active = new Set(entries.map(({ id }: Result) => id));
  expect(active.size).toBe(entries.length);
  expect(new Set(entries.map(({ kind }: { kind: string }) => kind))).toEqual(new Set(["house", "block", "component"]));
  for (const row of stacksRows()) expect(ids(row.slug)).toContain(`component:${row.slug}`);
  expect(ids("metric-strip").sort()).toEqual(["component:metric-strip", "house:metric-strip"]);
  expect(() => resolveEntry("metric-strip")).toThrow("Ambiguous");
  expect(inspect("house:metric-strip").from).toBe("@/house/figures/metric-strip");
  expect(inspect("component:metric-strip").from).toBe("@/stacks/ui/metric-strip");
  const pageIds = [];
  for (let offset: number | null = 0; offset !== null;) {
    const page = search({ offset, limit: 17 });
    pageIds.push(...page.items.map(({ id }: Result) => id));
    offset = page.next;
  }
  expect(pageIds.length).toBe(active.size);
  expect(new Set(pageIds)).toEqual(active);
}, 30000);

test("each contract links to real source and to existing pieces; a block can be imported and seen", () => {
  for (const entry of entries) {
    const piece = inspect(entry.id);
    expect(existsSync(join(root, piece.source)), entry.id).toBe(true);
    expect(piece.from, entry.id).toBeTruthy();
    for (const { id } of piece.related) expect(resolveEntry(id).id).toBe(id);
    if (entry.kind === "block") {
      expect(piece.props, entry.id).toBeTruthy();
      expect(piece.example, entry.id).toBeTruthy();
      expect(piece.preview).toBe(`/gallery/house/${entry.slug}`);
    } else if (entry.kind === "component" && entry.row.needs?.length) {
      expect(piece.props, entry.id).toBeTruthy();
      expect(piece.example, entry.id).toBeTruthy();
    }
  }
}, 60000);

test("only our code and the MIT base are served", () => {
  for (const { id } of entries) expect(inspect(id).source).toMatch(/^src\/(?:house|chat|domain|app|lib|shell)\/|^src\/stacks\/ui\//);
  expect(readFileSync(join(root, "src/stacks/LICENSE"), "utf8")).toContain("MIT License");
  expect(existsSync(join(root, "src/stacks/components"))).toBe(false);
}, 60000);

test("a request finds the same piece in either language", () => {
  for (const [english, spanish, id] of [
    ["allocate a payment across invoices", "repartir un cobro entre facturas", "block:payment-allocation"],
    ["fleet map with stops", "mapa de vehículos de reparto en tiempo real", "house:route-map"],
    ["pick orders along the aisles by location", "preparar pedidos en almacén por pasillos y ubicación", "block:warehouse-pick-path"],
  ]) {
    expect(ids(english)[0]).toBe(id);
    expect(ids(spanish)[0]).toBe(id);
  }
  expect(ids("bienvenida copiloto acciones rápidas")).toContain("house:prompt-box");
  expect(ids("consultar al asistente")).toContain("house:prompt-box");
});

test("weak matches are flagged and a miss stays empty", () => {
  const uncertain = search({ query: "review stargazing reports by nebula distance" });
  expect(uncertain.notes.join(" ")).toMatch(/Partial match|No reliable match/);
  expect(uncertain.unmatched).toContain("nebula");
  expect(search({ query: "qwertyxyz" }).items).toHaveLength(0);
});

test("the wire client and the CLI agree on namespaced search and constraints", () => {
  const args = ["scripts/catalogue.mjs", "find", "--json", "repartir", "cobro", "facturas"];
  const result = JSON.parse(execFileSync("node", args, { cwd: root, encoding: "utf8" }));
  expect(result.items.map(({ id }: Result) => id)).toEqual(ids("repartir cobro facturas"));
  const built = search({ uses: "house:confirm-dialog", kind: "block" }).items;
  expect(built.length).toBeGreaterThan(0);
  expect(built.every(({ id }: Result) => id.startsWith("block:"))).toBe(true);
  expect(inspect("PaymentAllocation", "source", 20).code).toBeTruthy();
  expect(() => inspect("../../.env")).toThrow("Unknown piece");
});
