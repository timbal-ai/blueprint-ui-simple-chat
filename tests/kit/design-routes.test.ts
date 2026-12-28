import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { designRows, pageUsage, repeatedStructures, showsPiece } from "../../scripts/checks/product-pages.mjs";

test("the swap hint follows rendered regions, not labels, justifications, imports or shared frames", () => {
  const src = mkdtempSync(join(tmpdir(), "design-shape-"));
  try {
    mkdirSync(join(src, "pages"));
    const fixture = (name: string, body: string) => {
      const path = join(src, "pages", `${name}.tsx`);
      writeFileSync(path, body);
      return [path, pageUsage(src, path)] as const;
    };
    const queue = `import { DecisionQueue as Requests } from "@/house/record/decision-queue";
import { ActivityTimeline } from "@/house/record/activity-timeline";
import { NodeFlow } from "@/house/charts/node-flow";`;
    const table = `import { TablePanel } from "@/house/list/table-panel"; const list = <TablePanel />;`;
    const time = `import { CalendarBar } from "@/house/time/calendar-bar";
import { ResourceTimeline } from "@/house/time/resource-timeline"; const time = <><CalendarBar /><ResourceTimeline /></>;`;
    const screens = new Map([
      fixture("arrival", `${queue}\n/** @why First job */ const a = <><Requests label="Release goods" /><ActivityTimeline /></>;`),
      fixture("review", `${queue}\n/** @why A different job */ const b = <><Requests label="Compare costs" /><ActivityTimeline /></>;`),
      fixture("orders", table), fixture("customers", table), fixture("bookings", time), fixture("rooms", time),
    ]);
    const mounted = [...screens.keys()].map((path, i) => ({ route: `/${i}`, path }));
    mounted.push({ route: "/alias", path: mounted[0].path });
    expect(repeatedStructures(mounted, screens)).toEqual([["DecisionQueue → ActivityTimeline", ["/0", "/1"]]]);
    const rows = designRows("| Route | Main object | Pieces |\n|---|---|---|\n| `/0` | reparto | `Requests` |");
    const screen = screens.get(mounted[0].path);
    expect(showsPiece(screen, rows.get("/0"))).toBe(true);
    expect(showsPiece(screen, { object: "balance", pieces: "`NodeFlow`" })).toBe(false);
  } finally {
    rmSync(src, { recursive: true, force: true });
  }
});

// Static fixtures only: run the real gate, without a product, a server or the registry cache.
test("the design gate checks mounted paths and their own compositions, not every file in a folder", () => {
  const root = mkdtempSync(join(tmpdir(), "design-routes-"));
  const write = (path: string, text: string) => writeFileSync(join(root, path), text);
  const check = (status = 0) => {
    const result = spawnSync("node", ["scripts/design-check.mjs"], { cwd: root, encoding: "utf8", env: { PATH: process.env.PATH } });
    expect(result.status, result.stderr).toBe(status);
    return result.stdout + result.stderr;
  };
  const design = `| Product | Fixture |
| First job | Find items |
| Entry | Items |
| Look | The kit's own |
| Route | Main object |
|---|---|
| \`/items\` | list |
| \`/items/:id\` | record |
| \`/items/:id/history\` | record |
| \`/items/:id/edit\` | form |
`;
  const basics = `import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { Badge } from "@/stacks/ui/badge";`;
  const page = (body: string) => `/** @job Use the fixture. @surface The fixture is one screen. */\nexport default function Page() { return <>${body}</>; }`;
  try {
    for (const path of ["scripts", "node_modules/typescript", "src/stacks", "registry/stacks.md", "src/app/config.ts", "src/house/catalog.ts", "src/chat/thread/slots.ts", "src/chat/thread/chat-thread-view.tsx"]) {
      cpSync(join(import.meta.dir, "../..", path), join(root, path), { recursive: true });
    }
    mkdirSync(join(root, "src/pages/items"), { recursive: true });
    write("src/app/nav.ts", "");
    write("src/main.tsx", "");
    write("src/App.tsx", `import Items from "@/pages/items/list-page";
import Editor from "@/pages/items/edit-page";
import Settings from "@/pages/settings-page";
const Record = lazy(() => import("@/pages/items/record-page"));
const app = <Routes>
  {/* <Route path="settings" element={<Settings />} /> */}
  <Route path="items">
    <Route index element={<Items />} />
    <Route path=":id" element={<Lazy page={<Record />} />} />
    <Route path=":id/history" element={<Record />} />
  </Route>
  <Route element={<Editor />} path="items/:id/edit" />
</Routes>;`);
    write("src/pages/settings-page.tsx", `import { Switch } from "@/stacks/ui/switch";\n${page("<Switch />")}`);
    write("src/pages/items/list-page.tsx", `${basics}\nimport { Rows } from "./rows";\n${page("<Rows /><Button /><Input /><Badge />")}`);
    write("src/pages/items/rows.tsx", `import { TablePanel } from "@/house/list/table-panel";\nexport const Rows = () => <TablePanel />;`);
    write("src/pages/items/record-page.tsx", `import { RecordPage } from "@/house/record/record-page";\n${page("<RecordPage />")}`);
    write("src/pages/items/edit-page.tsx", `${basics}\nimport type { RecordPageProps } from "@/house/record/record-page";\n${page("<Button /><Input /><Badge />")}`);
    write("DESIGN.md", design);
    const pass = check();
    expect(pass).toContain("3 mounted pages passed");
    expect(pass).toContain("3 of the");
    expect(pass).not.toContain("repeated body");
    expect(pass).not.toContain("list-page.tsx imports only generic base controls");
    expect(pass).toContain("edit-page.tsx imports only generic base controls");
    // R3 and R8: a screen that is no register starts from a block, and never draws the page's columns itself.
    const pieces = design.replace("| Route | Main object |\n|---|---|", "| Route | Main object | Pieces |\n|---|---|---|");
    write("src/pages/items/rows.tsx", `import { GroupedList } from "@/house/list/grouped-list";\nexport const Rows = () => <GroupedList />;`);
    const cite = (text: string) => write("DESIGN.md", pieces.replace("| `/items` | list |", `| \`/items\` | items to pack | \`GroupedList\` ${text} |`));
    cite("");
    expect(check(1)).toContain("`/items` starts from no block");
    cite("no block: made-up, no totals");
    expect(check(1)).toContain("the house has no `made-up`");
    cite("no block: blocked-work, no totals");
    expect(check()).not.toContain("starts from no block");
    write("src/pages/items/rows.tsx", `import { GroupedList } from "@/house/list/grouped-list";\nexport const Rows = () => <div className="grid @4xl/page:grid-cols-4"><GroupedList /></div>;`);
    expect(check(1)).toContain("columns of the page's own");
    write("src/pages/items/rows.tsx", `import { TablePanel } from "@/house/list/table-panel";\nexport const Rows = () => <TablePanel />;`);

    write("DESIGN.md", design.replace("| `/items/:id` | record |\n", ""));
    expect(check(1)).toContain("`/items/:id` names no main object");
    write("DESIGN.md", design.replace("| `/items/:id/history` | record |\n", ""));
    expect(check(1)).toContain("`/items/:id/history` names no main object");
    write("DESIGN.md", design.replace("| record |", "| list |"));
    expect(check(1)).toContain("`/items/:id` is a list, but its code draws none");
    write("DESIGN.md", design.replace("| form |", "| record |"));
    expect(check(1)).toContain("`/items/:id/edit` is a record, but its code draws none");

    // Same substantive JSX, different words, page-local wrapper, import alias and declared objects.
    // Only two of five mounted modules share this sequence and both already have @why.
    const app = `import Index from "@/pages/index-page";
import Other from "@/pages/other-page";
import Items from "@/pages/items/list-page";
import Record from "@/pages/items/record-page";
import Editor from "@/pages/items/edit-page";
const app = <Routes>
  <Route index element={<Index />} />
  <Route path="limits" element={<Other />} />
  <Route path="limits/:mode" element={<Other />} />
  <Route path="items" element={<Items />} />
  <Route path="items/:id" element={<Record />} />
  <Route path="items/:id/edit" element={<Editor />} />
</Routes>;`;
    const record = `| Product | Fixture |
| First job | Balance demand against supply |
| Entry | Follow demand through the grid |
| Look | The kit's own |
| Route | Main object | Pieces |
|---|---|---|
| \`/\` | balance de energía | \`NodeFlow\`, no block: budget-pace, no flow between sources |
| \`/limits\` | Límites de carga | \`Comparison\` |
| \`/limits/:mode\` | node-flow | |
| \`/items\` | list | |
| \`/items/:id\` | record | |
| \`/items/:id/edit\` | form | |`;
    const imports = `import { TablePanel } from "@/house/list/table-panel";
import { NodeFlow as Current } from "@/house/charts/node-flow";`;
    const why = (job: string, content: string) => page(content).replace("@job Use the fixture.", `@job ${job}\n * @why A different label.`);
    write("src/App.tsx", app);
    write("src/pages/index-page.tsx", `${imports}\n${why("Balance demand", '<Current /><TablePanel title="Exceptions" />')}`);
    write("src/pages/other-page.tsx", `import { Comparison } from "./comparison";\n${why("Check the limit", "<Comparison />")}`);
    write("src/pages/comparison.tsx", `${imports.replace(" as Current", "")}\nexport const Comparison = () => <><NodeFlow /><TablePanel title="Loads" /></>;`);
    write("DESIGN.md", record);
    const similar = check();
    expect(similar).toContain("repeated body in /, /limits: NodeFlow → TablePanel");
    expect(similar).toContain("Swap test");
    expect(similar).not.toContain("/limits/:mode");
    write("src/pages/comparison.tsx", `${imports}\nexport const Comparison = () => <><TablePanel /><Current /></>;`);
    expect(check()).not.toContain("repeated body");
    write("DESIGN.md", record.replace("`NodeFlow`", "`unknown-block`"));
    expect(check(1)).toContain("name a rendered component");
    write("DESIGN.md", record.replace("`NodeFlow`", "`NodeFlow`, `block:unknown-block`"));
    expect(check(1)).toContain("unknown block:unknown-block");
    write("DESIGN.md", record.replace("`NodeFlow`", "`NodeFlow`, `block:capacity-tradeoff`"));
    expect(check()).toContain("mounted pages passed");
    write("DESIGN.md", record.replace("Balance demand against supply", "_What is the first job?_"));
    expect(check(1)).toContain("`First job` row is not filled in");
    write("DESIGN.md", record);
    write("src/pages/index-page.tsx", `import Demo from '../stacks/samples/button';\n${page("<Demo />")}`);
    expect(check(1)).toContain("imports a component's sample");

    // Genuine repetitive lookup work needs neither a second layout nor a justification on every list.
    for (const file of ["index", "other", "items/list"]) {
      write(`src/pages/${file}-page.tsx`, `import { TablePanel } from "@/house/list/table-panel";\n${page("<TablePanel />")}`);
    }
    write("DESIGN.md", record.replace(/balance de energía|Límites de carga|node-flow/g, "list"));
    expect(check()).not.toContain("repeated body");
    write("src/pages/index-page.tsx", `import { TablePanel } from "@/house/list/table-panel";\n${page('<TablePanel title="Redundant title" />')}`);
    expect(check(1)).toContain("the screen's list has a `title`");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 30000);
