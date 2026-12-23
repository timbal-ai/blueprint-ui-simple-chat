import { DateChip } from "@/stacks/ui/date-chip";

// `now` pins today for the sample. Leave it out and the chip follows the viewer's clock.
const TODAY = "2026-03-14";

export default function DateChipSample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <DateChip variant="pill" date="2026-03-27" now={TODAY} />
      <DateChip variant="pill" date="2026-03-15" now={TODAY} />
      <DateChip variant="pill" date="2026-03-11" now={TODAY} />
      <DateChip variant="pill" date="2026-03-12" doneAt="2026-03-10" now={TODAY} />
    </div>
  );
}
