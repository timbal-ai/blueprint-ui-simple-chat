import { useState } from "react";

import type { Demo } from "@/gallery/demo";
import { Calendar } from "@/ui/calendar";
import { Checkbox } from "@/ui/checkbox";
import { DatePicker } from "@/ui/date-picker";
import { Field } from "@/ui/field";
import { Mail } from "@/ui/icons";
import { Input } from "@/ui/input";
import { SearchInput } from "@/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Switch } from "@/ui/switch";
import { Textarea } from "@/ui/textarea";

function Form() {
  const [role, setRole] = useState("editor");
  const [start, setStart] = useState<Date | null>(new Date(2026, 10, 30));
  return (
    <div className="grid max-w-2xl gap-x-6 gap-y-4 sm:grid-cols-2">
      <Field label="Name">
        <Input defaultValue="Ada Lovelace" />
      </Field>
      <Field label="Email" hint="Used for sign-in and receipts">
        <Input type="email" placeholder="you@company.com" leading={<Mail />} />
      </Field>
      <Field label="Role">
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="owner">Owner</SelectItem>
            <SelectItem value="editor">Editor</SelectItem>
            <SelectItem value="viewer">Viewer</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field label="Start date">
        <DatePicker value={start} onChange={setStart} />
      </Field>
      <Field label="Seats" error="Must be between 1 and 50">
        <Input defaultValue="120" inputMode="numeric" />
      </Field>
      <Field label="Workspace">
        <Input defaultValue="acme" disabled trailing={<span className="text-sm">.timbal.ai</span>} />
      </Field>
      <Field label="Notes" className="sm:col-span-2">
        <Textarea placeholder="Anything the team should know" />
      </Field>
    </div>
  );
}

function Toggles() {
  const [digest, setDigest] = useState(true);
  const [terms, setTerms] = useState<boolean | "indeterminate">("indeterminate");
  return (
    <div className="flex max-w-md flex-col gap-4">
      <Field label="Weekly digest" hint="Monday morning, by email" layout="inline">
        <Switch checked={digest} onCheckedChange={setDigest} />
      </Field>
      <Field label="Read-only mode" layout="inline">
        <Switch disabled />
      </Field>
      <Checkbox label="Notify me about new sign-ins" description="We email you when a new device signs in" defaultChecked />
      <Checkbox label="Select all" checked={terms} onCheckedChange={setTerms} />
      <Checkbox label="Unavailable on this plan" disabled />
    </div>
  );
}

function Search() {
  const [query, setQuery] = useState("invoices");
  return <SearchInput value={query} onValueChange={setQuery} placeholder="Search" aria-label="Search" className="max-w-64" />;
}

function Month() {
  const [day, setDay] = useState<Date | null>(new Date(2026, 10, 18));
  return <Calendar value={day} onChange={setDay} />;
}

const demo: Demo = {
  title: "Fields",
  summary: "Typed fields, select, date, checkbox and switch, wired to their label by Field",
  states: [
    { id: "form", label: "A form: labels, a hint, an error, a disabled field", render: () => <Form /> },
    { id: "toggles", label: "Switch and checkbox", render: () => <Toggles /> },
    { id: "search", label: "Search", render: () => <Search /> },
    { id: "calendar", label: "Calendar", render: () => <Month /> },
  ],
};

export default demo;
