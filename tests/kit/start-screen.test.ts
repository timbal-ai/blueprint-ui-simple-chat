import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { contentPieces, startProblems, startShape } from "../../scripts/checks/start-screen.mjs";

const IMPORTS = `
import { StartPage } from "@/house/agent/start-page";
import { DottedMap } from "@/house/figures/dotted-map";
import { BarChart } from "@/house/charts/bar-chart";
import { GroupedList } from "@/house/list/grouped-list";
import { DocumentList } from "@/house/record/document-list";
import { ActivityTimeline } from "@/house/record/activity-timeline";
import { Panel } from "@/house/layout/panel";
`;
const page = (body: string, head = "") => [{ path: "src/pages/home-page.tsx", text: `${IMPORTS}/** @job See the day. ${head} */\nexport default function Page() {\n  return (<>${body}</>);\n}\n` }];
const said = (files: { path: string; text: string }[]) => startProblems(files).map(({ message }) => message);
const start = (props: string, cards: string) => `<StartPage opening="scene" ${props}>${cards}</StartPage>`;
const CARDS = `<Row><Cell span={6}><Panel title="Needs you"><GroupedList groups={groups} /></Panel></Cell><Cell span={6}><BarChart title="Week" /></Cell></Row><ActivityTimeline events={events} />`;

describe("the first screen", () => {
  test("a greeting, a picture and cards of different pieces pass", () => {
    expect(said(page(start(`line={line} scene={<DottedMap points={points} />}`, CARDS)))).toEqual([]);
  });

  test("an entry with no StartPage says why, or fails", () => {
    expect(said(page(`<BarChart title="Week" />`))[0]).toContain("receives nobody");
    expect(said(page(`<BarChart title="Week" />`, "\n * @surface The rota is open all day on the wall screen."))).toEqual([]);
  });

  test("three things after the opening, and the fourth goes to its own page", () => {
    const files = page(start(`line={line} scene={<DottedMap points={points} />}`, `${CARDS}<DocumentList documents={documents} />`));
    expect(said(files)[0]).toContain("three at most");
  });

  test("the scene is a picture, never a list or nothing", () => {
    expect(said(page(start(`line={line}`, CARDS)))[0]).toContain("no `scene`");
    expect(said(page(start(`line={line} scene={<GroupedList groups={groups} />}`, CARDS)))[0]).toContain("which is no picture");
  });

  test("a scene in a component or a constant of the page's own is read through", () => {
    const files = page(start(`line={line} scene={<Map />}`, CARDS));
    files.push({ path: "src/pages/home/map.tsx", text: `import { DottedMap } from "@/house/figures/dotted-map";\nexport function Map() { return <DottedMap points={points} />; }` });
    expect(said(files)).toEqual([]);
  });

  test("fixed text, few pieces, two lists in a row and a greeting by hand", () => {
    expect(said(page(start(`line="Here is your day" scene={<DottedMap />}`, CARDS)))[0]).toContain("fixed text");
    expect(said(page(start(`line={line} scene={<DottedMap />}`, `<Panel title="Needs you"><p>{words}</p></Panel>`)))[0]).toContain("draws 1 piece ");
    expect(said(page(start(`line={line} scene={<DottedMap />}`, `<Panel title="Needs you"><GroupedList /></Panel>`)))).toEqual([]);
    expect(said(page(`<StartPage opening="brief" line={line}><ActivityTimeline /></StartPage>`))[0]).toContain("start-brief");
    expect(said(page(start(`line={line} scene={<DottedMap />}`, `<Row><Cell span={6}><GroupedList /></Cell><Cell span={6}><DocumentList /></Cell></Row><BarChart />`)))[0]).toContain("2 lists side by side");
    expect(said(page(`<p>{greeting()}</p>${start(`line={line} scene={<DottedMap />}`, CARDS)}`))[0]).toContain("written by hand");
  });

  test("a start's shape is how it opens, its picture, what follows and its rows", () => {
    expect(startShape(page(start(`line={line} scene={<DottedMap />}`, CARDS)))).toEqual({ opening: "scene", scene: ["dotted-map"], cards: ["grouped-list", "bar-chart", "activity-timeline"], rows: ["6+6"] });
    expect(startShape(page(`<BarChart title="Week" />`)).opening).toBe("surface");
  });

  test("the examples of the guide pass the check they teach", () => {
    const folder = join(import.meta.dir, "../../src/gallery/starts");
    const starts = readdirSync(folder).filter((file) => file.endsWith("-start.tsx"));
    expect(starts).toHaveLength(9);
    for (const file of starts) expect(said([{ path: file, text: readFileSync(join(folder, file), "utf8") }]).filter((message) => !message.includes("fixed text")), file).toEqual([]);
  });

  test("frames, controls and formats are not content", () => {
    expect(contentPieces(["@/house/layout/panel", "@/house/format", "@/house/controls/select", "@/house/charts/bar-chart", "@/house/layout/workspace", "@/stacks/ui/button"])).toEqual(["@/house/charts/bar-chart", "@/house/layout/workspace"]);
  });
});
