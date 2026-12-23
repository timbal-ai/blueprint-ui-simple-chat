import { useState } from "react";

import { DropdownMenu } from "@/house/controls/dropdown-menu";
import { ListFigures } from "@/house/figures/list-figures";
import { CalendarSheet } from "@/house/icons";
import { ORDERS, orderFigures, PERIODS, say } from "@/gallery/screens/orders-data";

/**
 * The figures over a list of orders: the period at the left changes them all,
 * and each says what it counts on hover or Tab. Narrowed, the line runs on
 * sideways under a fade.
 */
export default function ListFiguresSample() {
  const [period, setPeriod] = useState(PERIODS[1]);
  return (
    <ListFigures
      label={say("Pedidos del periodo", "Orders in the period")}
      figures={orderFigures(ORDERS, Number(period.value))}
      lead={
        <DropdownMenu
          triggerClassName="list-figures-period"
          trigger={<><CalendarSheet aria-hidden />{period.label}</>}
          width={200}
          groups={[{ items: PERIODS.map((item) => ({ id: item.value, label: item.label, onSelect: () => setPeriod(item) })) }]}
        />
      }
    />
  );
}
