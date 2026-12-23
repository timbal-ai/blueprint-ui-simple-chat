import { describe, expect, test } from "bun:test";

import { drawerProblems, isCheckedPage } from "../../scripts/checks/drawer.mjs";

const page = (body: string) => `import { RecordPage } from "@/house/record/record-page";\n${body}\nexport default function Page() { return null; }\n`;

describe("the drawer rule", () => {
  test("holds for the product's pages and the example screens, and for nothing else", () => {
    expect(isCheckedPage("src/pages/invoices-page.tsx")).toBe(true);
    expect(isCheckedPage("src/pages/settings/settings-page.tsx")).toBe(true);
    expect(isCheckedPage("src/gallery/screens/jobs-screen.tsx")).toBe(true);
    expect(isCheckedPage("src/gallery/house/record-detail.tsx")).toBe(false);
    expect(isCheckedPage("src/house/record/decision-queue.tsx")).toBe(false);
    expect(isCheckedPage("src/stacks/ui/side-sheet.tsx")).toBe(false);
    expect(isCheckedPage("src/gallery/screens/jobs-data.tsx")).toBe(false);
  });

  test("a record opened as a link to its own page passes", () => {
    const source = page(`import { TablePanel } from "@/house/list/table-panel";\nconst href = (row: { id: string }) => \`/invoices/\${row.id}\`;`);
    expect(drawerProblems("src/pages/invoices-page.tsx", source)).toEqual([]);
  });

  test("a record's detail in a sheet fails, naming the rule", () => {
    const source = page(`import { RecordDetail, SheetFacts } from "@/house/record/record-detail";`);
    const problems = drawerProblems("src/gallery/screens/cover-screen.tsx", source);
    expect(problems).toHaveLength(1);
    expect(problems[0]!.message).toStartWith("R7 RecordDetail");
    expect(problems[0]!.line).toBe(2);
  });

  test("ListDetail and a sheet of the base fail too", () => {
    expect(drawerProblems("src/pages/desk-page.tsx", page(`import { ListDetail } from "@/house/record/list-detail";`))).toHaveLength(1);
    expect(drawerProblems("src/pages/desk-page.tsx", page(`import { SideSheet } from "@/stacks/ui/side-sheet";`))).toHaveLength(1);
    expect(drawerProblems("src/pages/desk-page.tsx", page(`import { SideSheet as Details } from "@/house/controls/side-sheet";`))).toHaveLength(1);
    expect(drawerProblems("src/pages/desk-page.tsx", page(`<BottomSheet open={open} />`))).toHaveLength(1);
  });

  test("confirmations, dialogs, popovers, menus, a floating panel and CardListDetail pass", () => {
    const source = page(
      [
        `import { ConfirmDialog } from "@/house/confirm/confirm-dialog";`,
        `import { SheetLines } from "@/house/record/record-detail";`,
        `import { Dialog } from "@/stacks/ui/dialog";`,
        `import { Popover } from "@/stacks/ui/popover";`,
        `import { DropdownMenu } from "@/stacks/ui/dropdown-menu";`,
        `import { FloatingPanel } from "@/stacks/ui/floating-panel";`,
        `import { CardListDetail } from "@/house/record/card-list-detail";`,
      ].join("\n"),
    );
    expect(drawerProblems("src/pages/invoices-page.tsx", source)).toEqual([]);
  });

  test("a real record in a dialog is not an inline confirmation", () => {
    const path = "src/gallery/screens/records/example.tsx";
    expect(drawerProblems(path, page(`<Dialog open><RecordPage title="Record" /></Dialog>`))).toHaveLength(1);
    expect(drawerProblems(path, page(`<Dialog open>Confirm?</Dialog><RecordPage title="Record" />`))).toEqual([]);
    expect(drawerProblems(path, page(`import { RecordDetail as Details } from "@/house/record/record-detail";`))).toHaveLength(1);
  });

  test("`@sheet <reason>` lets a page keep its sheet; `@sheet` alone does not", () => {
    const kept = page(`/**\n * @sheet One short answer, asked while the call is on.\n */\nimport { RecordDetail } from "@/house/record/record-detail";`);
    expect(drawerProblems("src/pages/call-page.tsx", kept)).toEqual([]);
    const bare = page(`/** @sheet */\nimport { RecordDetail } from "@/house/record/record-detail";`);
    expect(drawerProblems("src/pages/call-page.tsx", bare)[0]!.message).toContain("@sheet needs its reason");
  });

  test("the house shelf and the vendored pieces are never checked", () => {
    expect(drawerProblems("src/gallery/house/record-detail.tsx", page(`<RecordDetail open />`))).toEqual([]);
    expect(drawerProblems("src/house/record/decision-queue.tsx", page(`<SideSheet />`))).toEqual([]);
  });
});
