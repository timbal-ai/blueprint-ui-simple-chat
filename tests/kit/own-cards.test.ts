import { expect, test } from "bun:test";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import { cardInPanel, ownCards } from "../../scripts/checks/own-cards.mjs";

const walk = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : path.endsWith(".tsx") ? [path] : [];
});
const root = join(import.meta.dir, "../../src");
const cards = ownCards([...walk(join(root, "house")), ...walk(join(root, "stacks/ui"))]);
const page = (inside: string, from = "@/house/controls/multi-line", name = "MultiLine") => `import { ${name} } from "${from}";\n<Panel title="Calls a day" aside={<b />}>${inside}</Panel>`;

test("the pieces that are a card are read from the kit's code, and what is only a control is not one", () => {
  for (const name of ["MultiLine", "ChartCard", "BarChart", "TablePanel", "CallTranscript", "CallPanel"]) expect(cards.has(name)).toBe(true);
  for (const name of ["CallPlayer", "GroupedList", "Select", "PromptInput", "StateMark", "Button"]) expect(cards.has(name)).toBe(false);
});

test("a card in a panel is found, by name", () => {
  expect(cardInPanel(page("<MultiLine labels={days} format={(n) => num(n)} />"), cards)?.name).toBe("MultiLine");
  expect(cardInPanel(page("{open ? <div><MultiLine /></div> : null}"), cards)?.name).toBe("MultiLine");
});

test("the case of a start is a card too: its evidence goes in without one", () => {
  const turn = (props: string) => page("<p />") + `\nimport { AmountBreakdown } from "@/house/figures/amount-breakdown";\n<StartTurn title="Roof"><AmountBreakdown${props} lines={lines} /></StartTurn>`;
  expect(cardInPanel(turn(""), cards)).toMatchObject({ name: "AmountBreakdown", frame: "StartTurn" });
  expect(cardInPanel(turn(" plain"), cards)).toBeNull();
});

test("one beside the panel, one with its card taken away and the product's own of the same name are let be", () => {
  expect(cardInPanel(page("<p>None</p>") + "<MultiLine />", cards)).toBeNull();
  expect(cardInPanel(page("<CallPanel bare name={who} />", "@/house/conversation/call-panel", "CallPanel"), cards)).toBeNull();
  expect(cardInPanel(page("<MultiLine />", "./multi-line"), cards)).toBeNull();
});
