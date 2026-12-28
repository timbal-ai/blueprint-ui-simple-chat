import { OrderTracker } from "@/house/record/order-tracker";

export default function OrderTrackerSample() {
  return (
    <div className="mx-auto w-full max-w-xl">
      <OrderTracker
        label="Order 20418"
        eta="Thursday, before noon"
        carrier={{ name: "Northway Freight", tracking: "NW 4471 208" }}
        step={2}
        steps={[
          { id: "placed", label: "Placed", time: "Mon 09:12" },
          { id: "packed", label: "Packed", time: "Tue 16:40" },
          { id: "way", label: "On its way", time: "Wed 07:05" },
          { id: "delivered", label: "Delivered" },
        ]}
        events={[
          { id: "3", time: "Wed 11:20", title: "Arrived at the regional depot", location: "Leeds" },
          { id: "2", time: "Wed 07:05", title: "Left the warehouse", location: "Hull" },
          { id: "1", time: "Tue 16:40", title: "Packed and labelled", location: "Hull" },
        ]}
      />
    </div>
  );
}
