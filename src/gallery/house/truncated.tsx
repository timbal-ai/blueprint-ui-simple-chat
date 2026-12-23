import { dayMonth, money } from "@/house/format";
import { Truncated } from "@/house/layout/truncated";
import type { TableColumn } from "@/house/list/table-fit";
import { TablePanel } from "@/house/list/table-panel";

interface Client {
  id: string;
  name: string;
  contact: string;
  lastInvoice: string;
  owed: number;
}

const CLIENTS: Client[] = [
  { id: "osk", name: "Osk Works", contact: "Jun Park", lastInvoice: "2026-12-18", owed: 980 },
  { id: "northfield", name: "Northfield Studio for Architecture and Landscape", contact: "Ines Varga", lastInvoice: "2026-12-14", owed: 3_120 },
  { id: "fernbrook", name: "Fernbrook", contact: "Mara Ellison", lastInvoice: "2026-12-11", owed: 4_200 },
  { id: "tarn", name: "Tarn & Vale Ceramics and Homeware Cooperative", contact: "Tomas Reyes-Whitcombe", lastInvoice: "2026-12-09", owed: 7_350 },
  { id: "quillon", name: "Quillon", contact: "Ada Lindqvist", lastInvoice: "2026-12-02", owed: 0 },
];

const COLUMNS: TableColumn<Client>[] = [
  { id: "name", header: "Client", cell: (client) => <Truncated text={client.name} className="max-w-40 font-medium text-ink" /> },
  { id: "contact", header: "Contact", cell: (client) => <Truncated text={client.contact} className="max-w-28" /> },
  { id: "last", header: "Last invoice", cell: (client) => dayMonth(client.lastInvoice) },
  { id: "owed", header: "Owed", numeric: true, cell: (client) => money(client.owed) },
];

/**
 * Two narrow columns of names, long and short. A long one is cut with an
 * ellipsis and said whole under the pointer; a short one has no tooltip,
 * because it has nothing to add.
 */
export default function TruncatedSample() {
  return (
    <TablePanel
      title="Clients"
      itemLabel="clients"
      itemOne="client"
      columns={COLUMNS}
      rows={CLIENTS}
      getRowId={(client) => client.id}
      search={{ text: (client) => `${client.name} ${client.contact}` }}
      className="mx-auto w-full max-w-2xl"
    />
  );
}
