import { toast } from "@/house/controls/toast";
import { num } from "@/house/format";
import { CsvImport, type ImportField } from "@/house/data/csv-import";

const FIELDS: ImportField[] = [
  { id: "name", label: "Name", required: true, aliases: ["customer", "company", "nombre", "cliente", "empresa"] },
  { id: "email", label: "Email", required: true, aliases: ["mail", "correo", "correo electrónico"], check: (value) => (/^\S+@\S+\.\S+$/.test(value) ? undefined : "not an email") },
  { id: "phone", label: "Phone", aliases: ["telephone", "teléfono", "móvil"] },
  { id: "city", label: "City", aliases: ["town", "ciudad", "población"] },
];

/** Customers from another system's export. */
export default function CsvImportSample() {
  return (
    <CsvImport
      label="Import customers"
      className="mx-auto w-full max-w-2xl"
      fields={FIELDS}
      unit={["customer", "customers"]}
      onImport={(rows) => { toast.success(`${num(rows.length)} imported`); }}
    />
  );
}
