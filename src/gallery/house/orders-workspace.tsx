import { useState } from "react";
import { OrdersWorkspace } from "@/house/stock/orders-workspace";
import type { Purchase } from "@/house/stock/orders";
import { toast } from "@/house/controls/toast";
import { PierOrders } from "./pier-orders";
import "@/styles/pier-receipt.css";

export default function OrdersSample() {
  const [data] = useState(PierOrders);
  const [rows, set] = useState(data.rows);
  function pack(selected: Purchase[]) {
    const ids = selected.filter((r) => r.stage === 0).map((r) => r.id);
    if (!ids.length) {
      toast("No unpacked orders selected");
      return;
    }
    function change(stage: 0 | 1) {
      set((list) => list.map((r) => (ids.includes(r.id) ? { ...r, stage } : r)));
    }
    change(1);
    toast("Packed · " + ids.join(", "), { action: { label: "Undo", onClick: () => change(0) } });
  }
  return (
    <div data-pier-orders="">
      <OrdersWorkspace
        rows={rows}
        days={data.days}
        prior={{ orders: 11, revenue: 156100 }}
        actions={[
          { id: "pack", label: "Pack selected", run: pack },
          {
            id: "export",
            label: "Export",
            run: (items) => {
              const url = URL.createObjectURL(
                new Blob(
                  [
                    JSON.stringify(
                      items.map(({ id, customer, placed, stage }) => ({ id, customer, placed, stage })),
                      null,
                      2,
                    ),
                  ],
                  { type: "application/json" },
                ),
              );
              const link = document.createElement("a");
              link.download = "orders.json";
              link.href = url;
              link.click();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            },
          },
        ]}
        onPrint={() => window.print()}
      />
    </div>
  );
}
