import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { ConfirmButton, ConfirmDialog } from "../src/house/confirm/confirm-dialog";
import { MetricSummary } from "../src/house/figures/metric-strip";
import { TablePanel, type TableSummary } from "../src/house/list/table-panel";
import { RecordViews } from "../src/house/record/record-views";

const metric = { label: "Pending", value: 0 };
const context = { label: "Overview", metrics: [false, metric] } satisfies TableSummary;
const rows = [{ id: "A" }];
const props = { rows, columns: [{ id: "id", header: "Item" }], getRowId: (row: { id: string }) => row.id };

describe("optional context", () => {
  test("no empty fold or trigger; a zero is a real value", () => {
    const empty = { label: "Overview", metrics: [false, null, undefined] } satisfies TableSummary;
    expect(render(<MetricSummary {...empty} />)).toBe("");
    expect(render(<TablePanel {...props} summary={empty} />)).not.toContain("Overview");
    expect(render(<TablePanel {...props} summary={{ label: "Overview", content: null }} />)).not.toContain("Overview");
    expect(render(<TablePanel {...props} summary={{ label: "Overview", content: [false, null] }} />)).not.toContain("Overview");
    const fold = render(<MetricSummary {...context} />);
    expect(fold).toContain("<details ");
    expect(fold).not.toContain("<details open");
    expect(fold).toContain(">0<");
  });

  test("the search bar keeps the summary beside columns, closed until requested", () => {
    const markup = render(<TablePanel {...props} search={{ text: (row) => row.id }} summary={context} />);
    expect(markup).toContain('role="search"');
    expect(markup).toContain('aria-label="Overview" aria-expanded="false"');
    expect(markup).not.toContain("Pending");
  });

  test("a card or board without search keeps its trigger without adding an input", () => {
    const summary = { label: "Overview", content: <p>Optional detail</p> };
    for (const markup of [
      render(<TablePanel {...props} title="Items" summary={summary} />),
      render(<TablePanel {...props} board={() => <p>Board</p>} end="Tools" summary={summary} />),
    ]) {
      expect(markup).not.toContain('role="search"');
      expect(markup).toContain('aria-label="Overview"');
      expect(markup).not.toContain("Optional detail");
    }
  });

  test("one view needs no switch; a record has one active tab at any width", () => {
    const options = ["a", "b", "c", "d", "e"].map((value) => ({ value, label: value }));
    const change = () => { throw new Error("Rendering changed the view"); };
    expect(render(<RecordViews label="Section" value="a" options={options.slice(0, 1)} onValueChange={change} />)).toBe("");
    const many = render(<RecordViews label="Section" value="c" options={options} onValueChange={change} />);
    expect(many.match(/role="tab"/g)).toHaveLength(options.length);
    expect(many.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(many).toContain('aria-label="Section"');
  });

  test("the trigger never writes and an unavailable action disables the dialog's button too", () => {
    const action = { act: "Delete", title: "Delete draft?", disabled: true, onConfirm: () => { throw new Error("Unexpected write"); } };
    const trigger = render(<ConfirmButton {...action} />);
    expect(trigger).toContain('aria-haspopup="dialog"');
    expect(trigger).toContain("disabled");
    const dialog = render(<ConfirmDialog {...action} open onClose={() => { throw new Error("Unexpected close"); }} />);
    expect(dialog).toMatch(/<button[^>]*disabled=""[^>]*>(?:(?!<\/button>).)*Delete/);
    expect(dialog).not.toContain('role="slider"');
  });
});
