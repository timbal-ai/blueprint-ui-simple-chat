import { SheetFacts } from "@/house/record/record-detail";
import { RecordViews } from "@/house/record/record-views";
import { urlChoice, useUrlState } from "@/lib/use-url-state";

const SECTIONS = [
  { value: "overview", label: "Overview" },
  { value: "access", label: "Access" },
  { value: "history", label: "History" },
] as const;

const SCHEMA = { section: urlChoice("section", SECTIONS.map(({ value }) => value)) };
const FACTS = {
  overview: [{ label: "Type", value: "Template" }, { label: "Format", value: "Document" }],
  access: [{ label: "Can edit", value: "Owners" }, { label: "Can read", value: "Team members" }],
  history: [{ label: "Last change", value: "Renamed" }],
};

/** One record, one URL parameter, the active section marked in place. */
export default function RecordViewsSample() {
  const { state, setState } = useUrlState<{ section: keyof typeof FACTS }>(SCHEMA, { section: "overview" });
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <RecordViews label="Document section" options={SECTIONS} value={state.section} onValueChange={(section) => setState({ section })} />
      <SheetFacts items={FACTS[state.section]} />
    </div>
  );
}
