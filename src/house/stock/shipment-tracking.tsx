import { BlockHeader } from "@/house/layout/block-header";
import { Truck } from "@/house/icons";
import { useState } from "react";
import { Select } from "@/house/controls/select";
import { SettingsRow } from "@/house/controls/settings-row";
import { words } from "@/house/locale";
import { DispatchQueue, ParcelProgress, type DispatchRoutes } from "./orders-workspace";
import { queue, type Purchase } from "./orders";
import { Sheet, type Commit } from "./fields";
import { useCartChange } from "./use-cart-change";

export interface ShippingRules {
  carrier: string;
  free: boolean;
  notify: boolean;
}
export interface ShipmentTrackingProps {
  /** Tracking is the screen: the page's header names it. */
  page?: boolean;
  /** Each shipment's own page: the row is its link, and the scans are read there. */
  rowHref?: DispatchRoutes["rowHref"];
  /** The search, filters, order and page in the URL (`useTableAddress`). */
  address?: DispatchRoutes["address"];
  rows: readonly Purchase[];
  carriers: string[];
  rules: ShippingRules;
  threshold: string;
  scope: string;
  onChange: Commit<ShippingRules>;
}
export function ShipmentTracking({ page, address, rowHref, rows, carriers, rules, threshold, scope, onChange }: ShipmentTrackingProps) {
  const t = words.work.stock.orders;
  const [id, pick] = useState(rows.find((r) => queue(r.stage) === "sent")?.id);
  const row = id === "" ? undefined : (rows.find((r) => r.id === id) ?? rows.find((r) => queue(r.stage) === "sent"));
  const { value, change, busy } = useCartChange(rules, onChange);
  return (
    <div className="@container space-y-5 text-body">
      {!page && <BlockHeader mark={<Truck />} title={t.tracking} line={scope} />}
      <div className="grid items-start gap-4 @3xl:grid-cols-2">
        <div className="min-w-0 @3xl:col-span-2">
          <DispatchQueue address={address} rowHref={rowHref} rows={rows} selected={rowHref ? undefined : row?.id} onPick={pick} tracking />
        </div>
        {!rowHref && row && (
          <div className="min-w-0">
            <ParcelProgress row={row} />
          </div>
        )}
        <Sheet
          label={t.rules}

          className="max-w-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 p-4">
            {t.default}
            <div className="w-48">
              <Select
                aria-label={t.default}
                disabled={busy}
                value={value.carrier}
                options={carriers.map((label) => ({ label, value: label }))}
                onValueChange={(carrier) => void change({ ...value, carrier }, t.default)}
              />
            </div>
          </div>
          <div className="divide-y divide-hairline [&_.settings-choice]:flex-nowrap [&_.settings-choice]:px-4">
            <SettingsRow
              variant="switch"
              label={t.free}
              description={threshold}
              checked={value.free}
              onCheckedChange={(free) => void change({ ...value, free }, t.free)}
            />
            <SettingsRow
              variant="switch"
              label={t.notify}
              description={scope}
              checked={value.notify}
              onCheckedChange={(notify) => void change({ ...value, notify }, t.notify)}
            />
          </div>
        </Sheet>
      </div>
    </div>
  );
}
