import { useState } from "react";
import { ApprovalsInbox, type ReviewItem } from "@/house/record/approvals-inbox";
import { type ActivityEvent } from "@/house/record/activity-timeline";
import { type DiscussionComment } from "@/house/record/discussion";
import { money, time, today, addDays } from "@/house/format";
import { team } from "./people-data";
export default function ReviewSample() {
  const [limit, change] = useState("150"),
    [outbound, ask] = useState(true),
    [messages, post] = useState<DiscussionComment[]>([]);
  const [events, log] = useState<ActivityEvent[]>(() =>
    ["approved the February statement", "requested a revision to the cover", "declined the dispatch fee"].map(
      (title, i) => ({
        id: title,
        title,
        who: team[i + 1],
        at: addDays(today(), -i) + "T08:30:00",
        body: i === 1 ? "Check the binding allowance on page four." : undefined,
      }),
    ),
  );
  const [items, set] = useState<ReviewItem[]>(() =>
    ["Refund the damaged print run", "Which proof should go to press?", "Release the dispatch bulletin"].map((title, i) => ({
      title,
      id: String(i),
      who: ["Studio billing", "Press desk", "Mail assistant"][i],
      urgent: !i,
      since: new Date(Date.now() - (3 - i) * 180000).toISOString(),
      expires: new Date(Date.now() + 3600000).toISOString(),
      detail: [
        "The courier confirmed water damage to two boxes. The refund covers the affected copies only.",
        "The press sheet and customer proof use different colour profiles. Leave instructions for the operator.",
        "The updated collection times will go to customers who ordered this week.",
      ][i],
      warning: i === 0 ? "The refund goes back to the card and cannot be taken back." : undefined,
      facts: [
        { id: "job", label: "Job", kind: "text", value: `Spring issue · PR-${809 + i}` },
        { id: "account", label: "Account", kind: "text", value: "Estuary Editions" },
        {
          id: "value",
          kind: "text",
          label: ["Refund", "Versions", "Recipients"][i],
          value: [money(385, true), "V8 / V9", "310"][i],
        },
      ],
      actions: [
        { id: "deny", label: "Decline", done: "Declined" },
        {
          id: "approve",
          label: ["Issue refund", "Use latest proof", "Send bulletin"][i],
          done: "Approved",
          primary: true,
          final: i !== 1,
        },
      ],
    })),
  );
  return (
    <ApprovalsInbox
      items={items
        .map((i) => ({
          ...i,
          undo: () => {
            set((old) => [...old, i]);
            log((old) => old.filter((e) => e.id !== i.id));
          },
        }))
        .map((i) =>
          i.id !== "1"
            ? i
            : {
                ...i,
                discussion: {
                  comments: messages,
                  viewer: team[0],
                  people: team,
                  title: "Press instructions",
                  onReply: (text, id) =>
                    post((old) => [...old, { id, text, author: team[0], time: time(new Date().toISOString()) }]),
                  onUndoReply: (id) => post((old) => old.filter((m) => m.id !== id)),
                },
              },
        )}
      events={events}
      rules={[
        {
          id: "credit",
          label: "Refunds",
          detail: "Ask above this amount",
          value: limit,
          options: [50, 150, 300, 500].map((n) => ({ value: String(n), label: money(n) })),
          change,
        },
        { id: "send", label: "Mailouts", detail: "Review before delivery", value: outbound, change: ask },
      ]}
      onDecide={(i, d) => {
        set((old) => old.filter((x) => x.id !== i.id));
        const at = new Date().toISOString();
        log((old) => [
          {
            id: i.id,
            title: `${d.done.toLowerCase()} ${["the print refund", "the latest proof", "the dispatch bulletin"][Number(i.id)]}`,
            who: team[0],
            at,
            body: i.id === "1" ? messages.at(-1)?.text : undefined,
          },
          ...old,
        ]);
      }}
    />
  );
}
