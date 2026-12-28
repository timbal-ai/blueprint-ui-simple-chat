import { useMemo } from "react";

import { DropdownMenu } from "@/house/controls/dropdown-menu";
import { save } from "@/house/confirm/save";
import { ListFigures } from "@/house/figures/list-figures";
import { money } from "@/house/format";
import { CalendarSheet, Download, Plus } from "@/house/icons";
import { PageState } from "@/house/layout/page-state";
import { FlagCell } from "@/house/list/cells";
import { exportCsv } from "@/house/list/export-csv";
import { optionsFrom, shownRows, type TableField, type TableView } from "@/house/list/table-filter";
import type { TableColumn } from "@/house/list/table-fit";
import { TablePanel } from "@/house/list/table-panel";
import { useTableAddress } from "@/house/list/use-table-address";
import { HeaderActions } from "@/house/menu/header-actions";
import type { StateDef } from "@/house/state/define";
import { StatusBadge } from "@/house/state/status-badge";
import { apiSend } from "@/lib/api/request";
import { useApiQuery } from "@/lib/api/use-api-query";
import { urlChoice, useUrlState } from "@/lib/use-url-state";
import { PageFill } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";

import { DELIVERY, draftOrder, itemsLabel, needsWork, orderDate, orderFigures, PAYMENT, PERIODS, PREPARATION, say, type Order } from "./orders-data";

const PATH = "/api/gallery/orders";
const SCHEMA = { period: urlChoice("period", PERIODS.map((period) => period.value)) };
const DEFAULTS = { period: PERIODS[0].value };
const ADDRESS = { filters: { payment: "payment", preparation: "preparation", delivery: "delivery", channel: "channel", at: "at" }, defaultView: "all" };
const SEARCH = { text: (order: Order) => `#${order.id} ${order.customer ?? ""}` };

const badge = (state: StateDef) => <StatusBadge tone={state.tone} progress={state.progress} emphasis={state.emphasis}>{state.label}</StatusBadge>;

const VIEWS: TableView<Order>[] = [
  { id: "all", label: say("Todos", "All") },
  { id: "unprepared", label: say("No preparados", "Unfulfilled"), match: (order) => order.preparation === "unprepared" },
  { id: "unpaid", label: say("Sin pagar", "Unpaid"), match: (order) => order.payment === "pending" },
  { id: "pickup", label: say("Para retirar", "For pickup"), match: (order) => order.preparation === "pickup" },
];

const COLUMNS: TableColumn<Order>[] = [
  { id: "order", header: say("Pedido", "Order"), width: 116, sortValue: (order) => Number(order.id), cell: (order) => <FlagCell flag={order.flag}>#{order.id}</FlagCell> },
  { id: "at", header: say("Fecha", "Date"), width: 139, sortValue: (order) => order.at, cell: (order) => orderDate(order.at) },
  { id: "customer", header: say("Cliente", "Customer"), width: 203, sortValue: (order) => order.customer ?? "", cell: (order) => order.customer ?? say("Sin cliente", "No customer") },
  { id: "channel", header: say("Canal", "Channel"), width: 90, cell: (order) => order.channel },
  { id: "total", header: "Total", width: 80, numeric: true, sortValue: (order) => order.total, cell: (order) => money(order.total, true) },
  { id: "payment", header: say("Estado del pago", "Payment status"), width: 224, cell: (order) => badge(PAYMENT[order.payment]) },
  { id: "preparation", header: say("Estado de preparación del pedido", "Fulfillment status"), width: 222, cell: (order) => badge(PREPARATION[order.preparation]) },
  { id: "items", header: say("Artículos", "Items"), width: 92, sortValue: (order) => order.items, cell: (order) => itemsLabel(order.items) },
  { id: "delivery", header: say("Estado de la entrega", "Delivery status"), width: 180, cell: (order) => (order.delivery ? badge(DELIVERY[order.delivery]) : null) },
  { id: "method", header: say("Forma de entrega", "Delivery method"), width: 160, cell: (order) => order.method },
];

const FILE = [
  { header: say("Pedido", "Order"), value: (order: Order) => `#${order.id}` },
  { header: say("Fecha", "Date"), value: (order: Order) => order.at },
  { header: say("Cliente", "Customer"), value: (order: Order) => order.customer },
  { header: say("Canal", "Channel"), value: (order: Order) => order.channel },
  { header: "Total", value: (order: Order) => order.total },
  { header: say("Pago", "Payment"), value: (order: Order) => PAYMENT[order.payment].label },
  { header: say("Preparación", "Fulfillment"), value: (order: Order) => PREPARATION[order.preparation].label },
  { header: say("Artículos", "Items"), value: (order: Order) => order.items },
  { header: say("Entrega", "Delivery"), value: (order: Order) => (order.delivery ? DELIVERY[order.delivery].label : null) },
];

/**
 * The shelf's orders screen, drawn after the owner's reference: the day's
 * figures in one line, the search bar the width of the list, and every column
 * kept, the table moving sideways in its frame. Handled orders are grey; the
 * ones that wait for someone are dark.
 *
 * @job Keep the shop's orders moving.
 * @see The orders not yet paid, packed or collected, in dark among the handled.
 * @act Choose them and mark them as fulfilled.
 */
export default function OrdersScreen() {
  const orders = useApiQuery<Order[]>(PATH);
  const address = useTableAddress(ADDRESS);
  const { state, setState } = useUrlState(SCHEMA, DEFAULTS);
  const rows = useMemo(() => orders.data ?? [], [orders.data]);
  const figures = useMemo(() => orderFigures(rows, Number(state.period)), [rows, state.period]);
  const fields = useMemo<TableField<Order>[]>(() => [
    { id: "payment", label: say("Estado del pago", "Payment status"), value: (order) => order.payment, options: optionsFrom(rows, (order) => order.payment, (value) => PAYMENT[value as Order["payment"]].label) },
    { id: "preparation", label: say("Preparación", "Fulfillment"), value: (order) => order.preparation, options: optionsFrom(rows, (order) => order.preparation, (value) => PREPARATION[value as Order["preparation"]].label) },
    { id: "delivery", label: say("Entrega", "Delivery"), value: (order) => order.delivery, options: optionsFrom(rows, (order) => order.delivery, (value) => DELIVERY[value as NonNullable<Order["delivery"]>].label) },
    { id: "channel", label: say("Canal", "Channel"), value: (order) => order.channel, options: optionsFrom(rows, (order) => order.channel) },
    { id: "at", label: say("Fecha", "Date"), kind: "date", value: (order) => order.at },
  ], [rows]);
  const period = PERIODS.find((item) => item.value === state.period) ?? PERIODS[0];

  const add = () => {
    const draft = draftOrder(rows);
    void save({
      send: () => apiSend(PATH, "POST", draft),
      undo: () => apiSend(`${PATH}/${draft.id}`, "DELETE"),
      refresh: orders.refresh,
      done: say(`Pedido #${draft.id} creado`, `Order #${draft.id} created`),
    });
  };
  const prepare = async (chosen: Order[]) => {
    const open = chosen.filter((order) => order.preparation !== "prepared");
    if (!open.length) return;
    const write = (change: (order: Order) => Partial<Order>) => Promise.all(open.map((order) => apiSend(`${PATH}/${order.id}`, "PATCH", change(order))));
    await save({
      send: () => write(() => ({ preparation: "prepared", preparedAt: new Date().toISOString() })),
      undo: () => write(({ preparation, preparedAt }) => ({ preparation, preparedAt: preparedAt ?? null }) as Partial<Order>),
      refresh: orders.refresh,
      done: open.length === 1 ? say("Pedido preparado", "Order fulfilled") : say(`${open.length} pedidos preparados`, `${open.length} orders fulfilled`),
    });
  };

  return (
    <PageFill width="full">
      <ScreenHeader
        actions={
          <HeaderActions
            acts={[
              {
                id: "export",
                label: say("Exportar", "Export"),
                icon: <Download />,
                disabled: !rows.length,
                onSelect: () => exportCsv(say("pedidos", "orders"), shownRows(rows, { search: SEARCH, fields, views: VIEWS, ...address }), FILE),
              },
              { id: "add", label: say("Pedido", "Order"), icon: <Plus />, primary: true, ink: true, disabled: !orders.data, onSelect: add },
            ]}
          />
        }
      />
      <PageState query={orders} skeleton={{ bands: [{ height: 67 }, { height: 36 }, { height: 480 }] }}>
        {(all) => (
          <>
            <ListFigures
              label={say("Pedidos del periodo", "Orders in the period")}
              figures={figures}
              lead={
                <DropdownMenu
                  triggerClassName="list-figures-period"
                  trigger={<><CalendarSheet aria-hidden />{period.label}</>}
                  width={200}
                  groups={[{ items: PERIODS.map((item) => ({ id: item.value, label: item.label, onSelect: () => setState({ period: item.value }) })) }]}
                />
              }
            />
            <TablePanel
              id="gallery-orders"
              sideways
              rows={all}
              columns={COLUMNS}
              getRowId={(order) => order.id}
              search={SEARCH}
              fields={fields}
              views={VIEWS}
              {...address}
              sort={address.sort ?? { id: "at", dir: "desc" }}
              waiting={needsWork}
              selection={{ actions: [{ id: "prepare", label: say("Marcar como preparados", "Mark as fulfilled"), run: prepare }] }}
              pageSize={50}
              itemLabel={say("pedidos", "orders")}
              itemOne={say("pedido", "order")}
              empty={say("Aún no hay pedidos", "No orders yet")}
            />
          </>
        )}
      </PageState>
    </PageFill>
  );
}
