import { useState } from "react";

import { FactRow, Facts, FactSelect, FactsGroup, FieldAdders, TitleField, ValueChip } from "@/house/record/record-fields";
import { RecordSection } from "@/house/record/record-page";
import { StateMark } from "@/house/state/state-mark";
import { Input } from "@/stacks/ui/input";
import { Switch } from "@/stacks/ui/switch";

const OPTIONAL = [
  { id: "week", label: "Weekly rate" },
  { id: "deposit", label: "Deposit" },
  { id: "insurance", label: "Insurance" },
];

/**
 * The parts of a record's page, in their two states: the name as a field; the
 * optional fields as dashed adders that become fields when pressed; a label
 * and its value in one chip; a side group with values chosen in place.
 */
export default function RecordFieldsSample() {
  const [name, setName] = useState("Dumper DP-03");
  const [added, setAdded] = useState<string[]>([]);
  const [depot, setDepot] = useState("Teruel");
  const [vat, setVat] = useState(true);
  return (
    <div className="grid gap-8 @3xl/page:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-6 @3xl/page:col-span-2">
        <TitleField label="Name" value={name} onChange={setName} />
        <RecordSection title="Rate" description="Press an adder to add its field.">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-3">
              <Input size="sm" aria-label="Day rate" suffix="a day" defaultValue="95" className="max-w-40" />
              {OPTIONAL.filter((field) => added.includes(field.id)).map((field) => (
                <Input key={field.id} size="sm" aria-label={field.label} placeholder={field.label} className="max-w-40" />
              ))}
            </div>
            <FieldAdders items={OPTIONAL.filter((field) => !added.includes(field.id))} onAdd={(id) => setAdded([...added, id])} />
            <div className="flex flex-wrap gap-2">
              <ValueChip label="Serial" value="DP-03-2291" />
              <ValueChip label="Size" values={["1 t", "3 t", "6 t"]} />
              <ValueChip label="Charge VAT" control={<Switch size="sm" aria-label="Charge VAT" checked={vat} onCheckedChange={setVat} />} />
              <ValueChip label="Note" value="A very long value that does not fit in its chip and is cut with its tooltip" />
            </div>
          </div>
        </RecordSection>
        <RecordSection title="Last rental">
          <div className="flex flex-col gap-5">
            <Facts items={[{ label: "Customer", value: "Áridos Moncayo" }, { label: "Contract", value: "CT-2291" }, { label: "Out", value: "4 Mar" }, { label: "Back", value: "18 Mar" }]} />
            <Facts sum items={[{ label: "14 days", value: "€1,330.00" }, { label: "VAT 21%", value: "€279.30" }, { label: "Total", value: "€1,609.30" }]} />
          </div>
        </RecordSection>
      </div>
      <aside className="flex min-w-0 flex-col divide-y divide-hairline *:py-4 *:first:pt-0">
        <FactsGroup>
          <StateMark tone="neutral" progress="none">
            Draft
          </StateMark>
        </FactsGroup>
        <FactsGroup>
          <FactRow label="Depot">
            <FactSelect label="Depot" value={depot} onChange={setDepot} options={["Zaragoza", "Huesca", "Teruel"].map((value) => ({ value, label: value }))} />
          </FactRow>
          <FactRow label="Brand">Orbe</FactRow>
        </FactsGroup>
        <FactsGroup title="Notes">
          <FactRow quiet>None</FactRow>
        </FactsGroup>
      </aside>
    </div>
  );
}
