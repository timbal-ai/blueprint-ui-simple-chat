import { expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { DatePicker } from "@/house/controls/date-picker";
import { Field, FieldRow, Fields } from "@/house/controls/field";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Select } from "@/house/controls/select";
import { Input } from "@/stacks/ui/input";
import { NumberInput } from "@/stacks/ui/number-input";
import { Textarea } from "@/stacks/ui/textarea";

const options = [{ value: "a", label: "A" }];

test("every control of a form writes the same label, over its box", () => {
  const html = render(
    <Fields>
      <Input label="Name" /><Input size="sm" label="Small" /><Textarea label="Note" /><NumberInput label="Units" />
      <Select label="Depot" options={options} value="a" onValueChange={() => {}} /><DatePicker label="Opens" />
      <Field label="Speed"><SegmentedControl aria-label="Speed" options={options} value="a" onValueChange={() => {}} /></Field>
    </Fields>,
  );
  for (const label of ["Name", "Small", "Note", "Units", "Depot", "Opens", "Speed"]) {
    expect(html).toMatch(new RegExp(`<(?:label|span)[^>]*class="field-label"[^>]*>${label}</`));
  }
});

test("a row takes its widths, and an error or a help belongs to its own field", () => {
  const html = render(<FieldRow widths="2fr 1fr"><Field label="City" error="Missing"><i /></Field><Field label="Country" help="Two letters"><i /></Field></FieldRow>);
  expect(html).toContain("grid-template-columns:minmax(0,2fr) minmax(0,1fr)");
  expect(html).toMatch(/role="alert"[^>]*>Missing/);
  expect(html).toContain("Two letters");
});
