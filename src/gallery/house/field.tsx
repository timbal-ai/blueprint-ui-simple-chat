import { useState } from "react";

import { Field, FieldRow, Fields } from "@/house/controls/field";
import { DatePicker } from "@/house/controls/date-picker";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Select } from "@/house/controls/select";
import { Panel } from "@/house/layout/panel";
import { Input } from "@/stacks/ui/input";

const DEPOTS = ["Lyon Saint-Priest", "Marseille Fos", "Turin Orbassano"].map((value) => ({ value, label: value }));
const COUNTRIES = ["FR", "IT", "ES"].map((value) => ({ value, label: value }));
const SPEEDS = ["Standard", "Express"].map((value) => ({ value, label: value }));

/** Every kind of field in one form: one label, boxes that meet, and help that moves nothing beside it. */
export default function FieldSample() {
  const [order, setOrder] = useState({ depot: DEPOTS[0].value, place: "Maison Alpine, Grenoble", city: "Grenoble", country: "FR", speed: "Standard", date: null as Date | null, dock: "" });
  const set = (part: Partial<typeof order>) => setOrder((before) => ({ ...before, ...part }));
  return (
    <Panel title="Delivery" className="mx-auto w-full max-w-lg" bodyClassName="px-4 pb-4">
      <Fields>
        <Select label="Origin depot" options={DEPOTS} value={order.depot} onValueChange={(depot) => set({ depot })} />
        <Input label="Destination" value={order.place} onValueChange={(place) => set({ place })} />
        <FieldRow widths="2fr 1fr">
          <Input label="City" value={order.city} onValueChange={(city) => set({ city })} />
          <Select label="Country" options={COUNTRIES} value={order.country} onValueChange={(country) => set({ country })} />
        </FieldRow>
        <FieldRow>
          <DatePicker label="Deliver on" value={order.date} onValueChange={(date) => set({ date })} />
          <Input label="Dock, when the site has more than one" value={order.dock} onValueChange={(dock) => set({ dock })} placeholder="Any" />
        </FieldRow>
        <Field label="Speed">
          <SegmentedControl aria-label="Speed" layout="stretch" options={SPEEDS} value={order.speed} onValueChange={(speed) => set({ speed })} />
        </Field>
      </Fields>
    </Panel>
  );
}
