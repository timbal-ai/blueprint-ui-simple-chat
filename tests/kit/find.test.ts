import { beforeAll, describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

import { BLOCKS } from "../../scripts/catalogue/blocks.mjs";
import { outlineOf } from "../../scripts/catalogue/outline.mjs";
import { modelTypes } from "../../scripts/catalogue/props.mjs";
import { houseCatalog, jobRows, stacksRows } from "../../scripts/catalogue/rows.mjs";
import { choices, entriesOf, noticesFor, rank, termsOf } from "../../scripts/catalogue/search.mjs";
import { QUIET, STACK_WORDS } from "../../scripts/catalogue/words.mjs";

type Hit = { entry: { slug: string; name: string } };
type Result = Record<"house" | "component" | "block", Hit[]> & { jobs: { job: string }[]; missed: { word: string; near: string[] }[] };

let find: (...words: string[]) => Result;

beforeAll(async () => {
  const house = await houseCatalog();
  const entries = entriesOf(stacksRows(), house.rows, house.jobs);
  const jobs = jobRows();
  find = (...words) => rank(entries, jobs, words);
});

const slugs = (hits: Hit[]) => hits.map((hit) => hit.entry.slug);
const presented = (query: string) => slugs(choices(find(query)));
const cli = (...args: string[]) => execFileSync("node", ["scripts/catalogue.mjs", ...args], { encoding: "utf8", env: { PATH: process.env.PATH } });

describe("ux:find, before choosing a composition", () => {
  const ux = (...words: string[]) => execFileSync("node", ["scripts/catalogue.mjs", "flows", ...words], { encoding: "utf8" }).trim();

  test("returns the existing interaction note without offering a layout or an implementation", () => {
    const note = ux("traspaso entre almacenes");
    expect(note).toBe(ux("transfer stock"));
    expect(note).toContain("source balance");
    expect(note).toContain("without losing the other");
    expect(note).not.toMatch(/stock-allocation|stacks:|gallery|compositions\.md|import /);
  });

  test("follows the constraint and never fills a miss with unrelated suggestions", () => {
    expect(ux("entrevistas disponibilidad")).toContain("availability");
    expect(ux("vincular evidencia entrevistas")).toContain("transcript moments");
    expect(ux("entrevistas fotosíntesis")).toContain("No matching local flow");
    expect(ux()).toStartWith("Usage:");
  });

  // What a person writes is a sentence, not two keywords: the words no flow uses must not hide the ones it does.
  test("a whole sentence finds its flow, in either language", () => {
    expect(ux("seguimiento de oportunidades comerciales: quién contactar hoy y qué decir")).toContain("sales");
    expect(ux("actualizar CRM después de una llamada: aceptar cambios propuestos por IA")).toContain("suggested field changes");
    expect(ux("forecast pipeline review deals at risk before weekly meeting")).toContain("moving deals through stages");
    expect(ux("approve draft and send")).toContain("drafted email");
    expect(ux("firmar un contrato antes de que caduque")).toContain("before it expires");
  });
});

describe("stacks:find", () => {
  test("a word, its stems and its synonyms in either language are one term", () => {
    const [term] = termsOf(["aprobaciones"]);
    expect(term.alts).toContain("approv");
    expect(termsOf(["the", "of", "la"])).toEqual([]);
    expect(termsOf(["list"])[0].alts).toContain("listado");
  });

  test("a table finds the house list first, and the small one behind it", () => {
    const result = find("table");
    expect(slugs(result.house)[0]).toBe("table-panel");
    expect(slugs(result.house)).toContain("data-table");
  });

  test("a job's own words bring its curated pieces", () => {
    const result = find("refund", "approval");
    expect(result.jobs.map((job) => job.job)).toContain("Approve or deny a request");
    expect(slugs(result.component).slice(0, 3)).toContain("approval-request");
    expect(slugs(result.house)).toContain("confirm-dialog");
  });

  test("Spanish finds the same pieces as English", () => {
    const spanish = find("calendario", "semana");
    expect(slugs(spanish.house)).toContain("calendar-bar");
    expect(slugs(spanish.block)).toContain("team-calendar");
    expect(slugs(find("confirmar", "borrar").house)[0]).toBe("confirm-dialog");
  });

  test("a piece named for the word comes before one that mentions it", () => {
    expect(slugs(find("pipeline").house)[0]).toBe("pipeline-board");
    expect(slugs(find("kanban").house)[0]).toBe("kanban-board");
  });

  test("a miss suggests the words spelled closest", () => {
    const result = find("calender");
    expect(slugs(result.block)).toEqual([]);
    expect(result.missed[0].near).toContain("calendar");
  });
});

describe("stacks:find, with a brief's own words", () => {
  const first = (result: Result, kind: "house" | "component" | "block") => slugs(result[kind])[0];

  test("existing reusable contracts remain discoverable within house results in both languages", () => {
    expect(first(find("turnos", "guardias", "quién", "cubre", "franja", "semana"), "house")).toBe("cover-grid");
    expect(first(find("shift", "cover", "on-call", "week", "gaps"), "house")).toBe("cover-grid");
    expect(first(find("solicitudes", "vacaciones", "ausencias", "aprobar"), "house")).toBe("decision-queue");
    expect(first(find("approve", "time", "off", "requests"), "house")).toBe("decision-queue");
    expect(first(find("nómina", "conceptos", "gestoría"), "house")).toBe("pay-statement");
    expect(first(find("payslip", "deductions"), "house")).toBe("pay-statement");
    expect(first(find("carné", "certificado", "caduca", "renovar"), "house")).toBe("document-list");
    expect(first(find("certificate", "licence", "expiring", "renew"), "house")).toBe("document-list");
    expect(first(find("altas", "bajas", "incorporación", "tareas"), "house")).toBe("checklist");
    expect(slugs(find("ficha", "persona", "documentos", "historial").house)).toEqual(expect.arrayContaining(["document-list", "activity-timeline"]));
  });

  test("other domains find their blocks and components by their own words", () => {
    expect(first(find("pedido", "de", "compra", "albarán", "factura", "cuadrar"), "block")).toBe("purchase-order-match");
  });

  test("engineering and agent pieces stay out of a business query, and come when named", () => {
    const approve = find("approve", "quotes");
    expect(slugs(approve.block)).not.toContain("operation-history");
    expect(slugs(find("payslip", "deductions", "payroll", "run").block)).not.toContain("run-trace");
    expect(slugs(find("service", "uptime").block)).toContain("health-strip");
  });

  test("an answer is a short list, never the whole catalogue", () => {
    for (const words of [["despacho", "técnicos", "agenda", "del", "día"], ["approve", "returns", "credit", "notes"], ["customer", "site", "equipment", "history"]]) {
      expect(choices(find(...words)).length).toBeLessThanOrEqual(10);
    }
  });
});

describe("stacks:find, the implementation shortlist for the chosen interaction", () => {
  test("similar nouns, different constraints: physical path, packing limit or allocation", () => {
    expect(presented("preparar pedidos en almacén por pasillos y ubicación")[0]).toBe("warehouse-pick-path");
    expect(presented("preparar pedidos en almacén repartir peso por cajas")[0]).toBe("parcel-packing-bench");
    expect(presented("Necesito preparar pedidos en el almacén sin volver a recorrer los mismos pasillos")[0]).toBe("warehouse-pick-path");
    expect(presented("Necesito preparar pedidos en el almacén sin que ningún bulto supere el peso máximo")[0]).toBe("parcel-packing-bench");
    expect(presented("repartir stock escaso entre pedidos pendientes")[0]).toBe("stock-allocation");
  });

  test("interviews as evidence vs interviews to schedule", () => {
    expect(presented("link interview quotes to findings")).toContain("call-transcript");
    expect(presented("schedule candidate interview panel availability")[0]).toBe("interview-loop-builder");
  });

  test("a formerly hidden interaction can outrank the nouns and the surrounding industry", () => {
    expect(presented("ofrecer plaza cancelada a la lista de espera")[0]).toBe("workshop-waitlist");
    expect(presented("ajustar aforo según disposición del aula y plazas disponibles")[0]).toBe("room-layout-capacity");
    expect(presented("reparar solapamiento de subtítulos")[0]).toBe("caption-timing-repair");
  });

  test("a block and a house piece answer together, each ready to import", () => {
    const output = cli("find", "aprobar solicitudes de compra contra presupuesto disponible");
    expect(output).toContain("house:decision-queue");
    expect(output).toContain("block:");
    expect(output).toContain("remaining budget");
    expect(output).not.toMatch(/template:|use these first/i);
  });

  test("direct tools are valid: filter records, read the timetable", () => {
    expect(presented("filter records by name in a long list")[0]).toBe("table-panel");
    const lookup = presented("Look up invoices by customer and state");
    expect(lookup).toContain("table-panel");
    expect(lookup).not.toContain("metric-strip");
    for (const query of ["weekly reservation timetable by room", "horario semanal de reservas por sala"]) {
      expect(presented(query).slice(0, 3)).toEqual(expect.arrayContaining(["calendar-bar", "resource-timeline"]));
    }
  });

  test("every link in the catalogue ends in a piece that exists", async () => {
    const house = await houseCatalog();
    const known = new Set([...house.rows.map((row) => row.slug), ...stacksRows().map((row: { slug: string }) => row.slug)]);
    expect(house.rows.flatMap((row) => [...(row.instead ?? []), ...(row.with ?? []), ...Object.keys(row.compare ?? {})]).filter((slug) => !known.has(slug))).toEqual([]);
  });
});

describe("stacks:show, a block's shape", () => {
  test("every cue belongs to a piece that exists", async () => {
    const house = await houseCatalog();
    const own = new Set(house.rows.map((row) => row.slug));
    const slugs = new Set([...own, ...stacksRows().map((row: { slug: string }) => row.slug)]);
    expect(Object.keys(BLOCKS).filter((slug) => !own.has(slug))).toEqual([]);
    expect([...QUIET, ...Object.keys(STACK_WORDS)].filter((slug) => !slugs.has(slug))).toEqual([]);
  });

  test("a composition's data types are complete, including nested fields and union branches", () => {
    const shape = 'export type Gap = { kind: "short"; count: number } | { kind: "full" };';
    expect(modelTypes("example.ts", `${shape}\nconst other = 3;`)).toBe(shape);
  });

  test("the outline names the pieces a block is drawn with, not its glyphs", () => {
    const shape = outlineOf(readFileSync("src/house/record/payment-allocation.tsx", "utf8"), { name: "PaymentAllocation" }).join("\n");
    expect(shape).toContain("ConfirmButton");
    expect(shape).not.toContain("@/house/icons");
  });

  test("show gives a block's import, its props and a working sample", () => {
    const output = cli("show", "block:handoff-readback", "block:receipt-policy-review");
    expect(output).toContain('import { HandoffReadback } from "@/house/access/handoff-readback"');
    expect(output).toContain('from "@/house/money/receipt-policy-review"');
    expect(output).toContain("built with:");
    expect(output).toContain("// src/gallery/house/handoff-readback.tsx");
  });
});

describe("stacks:find, a fourth domain and what it does not have", () => {
  test("a property manager's words find their pieces too", () => {
    expect(slugs(find("contratos", "alquiler", "vencen", "renovar").house)[0]).toBe("document-list");
    expect(slugs(find("fianzas", "devolución", "aprobar").house)[0]).toBe("decision-queue");
  });

  test("the map notice only answers a map query, not an isolated word from a phrase", () => {
    const pieces = slugs(find("mapa", "técnicos", "ubicación").house);
    expect(pieces[0]).toBe("route-map");
    expect(pieces).toContain("dotted-map");
    expect(noticesFor(["street map"])[0].text).toContain("house:route-map");
    expect(noticesFor(["plano", "de", "calles"])).toHaveLength(1);
    expect(noticesFor(["pedido de compra"])).toEqual([]);
    expect(noticesFor(["delivery", "route"])).toEqual([]);
  });
});

describe("ids a reader guesses", () => {
  test("the wrong family still opens the piece, under its real id; an unknown name does not", async () => {
    const { inspect, search } = await import("../../scripts/catalogue/registry.mjs");
    expect(inspect("block:decision-queue").id).toBe("house:decision-queue");
    expect(inspect("house:cells").id).toBe("house:table-cells");
    expect(() => inspect("block:nothing-like-it")).toThrow("Unknown piece");
    // Before importing a block as a screen, a reader sees which routes it takes.
    const board = search({ query: "tablero de ventas por etapa" }).items[0];
    expect(board.id).toBe("block:deal-pipeline-board");
    expect(board.routes).toContain("rowHref");
    expect(search({ query: "queue of blocked items with age" }).items[0].id).toBe("block:blocked-work");
  });
});
