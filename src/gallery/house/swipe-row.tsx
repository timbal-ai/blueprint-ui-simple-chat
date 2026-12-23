import { useState } from "react";
import { SwipeRow } from "@/house/list/swipe-row";
import { Panel } from "@/house/layout/panel";
import { Avatar } from "@/stacks/ui/avatar";

export default function Sample() {
  const [items, setItems] = useState(
    ["Alto Paper", "Olive Lane", "Dune Press"].map((name, i) => ({
      name,
      pinned: false,
      hidden: false,
      title: ["Stock availability", "Sample order", "Shipping estimate"][i],
    })),
  );
  return (
    <Panel title="Supplier messages" className="mx-auto w-full max-w-lg" bodyClassName="px-2 pb-2">
      {items.every((item) => item.hidden) && <p className="p-2 text-body text-ink-secondary">Inbox clear</p>}
      {items
        .filter((item) => !item.hidden)
        .map((item) => {
          function replace(next: typeof item) {
            setItems((rows) => rows.map((r) => (r.name === item.name ? next : r)));
          }
          return (
            <SwipeRow
              key={item.name}
              label={item.name}
              start={{
                label: item.pinned ? "Unflag" : "Flag",
                done: item.pinned ? "Flag removed" : "Flagged",
                run: () => replace({ ...item, pinned: !item.pinned }),
                undo: () => replace(item),
              }}
              end={[
                {
                  label: "Archive",
                  done: "Message archived",
                  run: () => replace({ ...item, hidden: true }),
                  undo: () => replace(item),
                },
                {
                  label: "Delete",
                  destructive: true,
                  question: `Delete the message from ${item.name}?`,
                  run: () => setItems((rows) => rows.filter((r) => r.name !== item.name)),
                },
              ]}
            >
              <div className="flex items-center gap-3">
                <Avatar name={item.name} className="grayscale" size="sm" />
                <div>
                  {item.name}
                  {item.pinned && " · Flagged"}
                  <p className="text-xs text-ink-secondary">{item.title}</p>
                </div>
              </div>
            </SwipeRow>
          );
        })}
    </Panel>
  );
}
