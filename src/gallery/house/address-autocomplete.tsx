import { useState } from "react";
import { AddressAutocomplete } from "@/house/controls/address-autocomplete";
const addresses = [
  { id: "a", label: "18 Harbor Lane", city: "Portland, ME 04101" },
  { id: "b", label: "21 Harbor Avenue", city: "Boston, MA 02110" },
  { id: "c", label: "45 Harbor Road", city: "Salem, MA 01970" },
];
export default function AddressAutocompleteSample() {
  const [value, setValue] = useState("");
  return (
    <div data-field-demo="address-autocomplete" className="mx-auto w-full max-w-md space-y-3 text-body text-ink">
      <p className="font-medium">Delivery address</p>
      <AddressAutocomplete label="Delivery address" value={value} onChange={setValue}
        suggest={query => addresses.filter(row => row.label.toLowerCase().includes(query.toLowerCase()))} />
    </div>
  );
}
