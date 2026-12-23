import { useState } from "react";
import { SupportInbox, type SupportMail } from "@/house/assistant/support-inbox";
import { team, firms } from "./people-data";
import { today, dayMonth, addDays, money } from "@/house/format";
import { toast } from "@/house/controls/toast";
import { ClipboardCheck, FileText, Receipt } from "@/house/icons";
const folders = ["Reply", "Later", "Archive"];
const greeting = `Hello ${team[0].split(" ")[0]},\n\nI’m sorry the prints arrived creased. I found your `;
const order = "print order";
const location = "Boston";
const addressLine = ". Could you send a photo of the prints and packaging?\n\nI can reserve another set for your ";
const opening = "Monday";
const question = " studio and check delivery before ";
const replacement = greeting + order + addressLine + location + question + opening + ".\n\nBest,\nThe print team";
const locationStart = greeting.length + order.length + addressLine.length;
const dateStart = locationStart + location.length + question.length;
export default function SupportSample() {
  const [mail, set] = useState<(SupportMail & { folder: string })[]>(() =>
    [
      [
        "Damaged prints",
        `Hello,\n\nThree prints have creases across the centre. Could you replace them before our gallery opens on Monday?\n\nThanks,\n${team[0]}`,
        "A replacement is needed before the gallery opens on Monday.",
        replacement,
      ],
      [
        "Saturday delivery",
        "Can the team deliver this Saturday?",
        "Weekend arrival requested",
        "We only deliver on weekdays. Would Friday morning work for you?",
      ],
      [
        "Ink sample",
        "Please let me know when the ink is back.",
        "Waiting for supplier",
        "I’ll check on the next delivery.",
      ],
      [
        "Paper order",
        "We’ve decided to keep the original paper weight. Thank you!",
        "No change to the order",
        "Thanks for confirming the weight.",
      ],
      [
        "Order received",
        "The order came through. Thank you!",
        "Delivery confirmed",
        "Glad to hear the posters arrived.",
      ],
      ["Billing contact", "I’ve updated the accounts address.", "No action needed", "Thanks for keeping us updated."],
    ].map(([subject, body, reason, draft], i) => ({
      subject,
      body,
      reason,
      draft,
      unsorted: i >= 2,
      draftFacts: i
        ? undefined
        : [
            {
              start: greeting.length,
              end: greeting.length + order.length,
              source: `${firms[i]} · Print order · ${dayMonth(addDays(today(), -1))}`,
            },
            { start: locationStart, end: locationStart + location.length, source: `${team[i]} · Contact location` },
            { start: dateStart, end: dateStart + opening.length, source: `${team[i]} · Original message` },
          ],
      id: String(i),
      folder: folders[i < 2 ? 0 : i === 2 ? 1 : 2],
      customer: {
        name: team[i],
        email: `office@studio${i}.example`,
        detail: `Studio lead · ${firms[i]}`,
        phone: `+1 202 555 010${i}`,
        city: "Boston · US",
      },
      at: `${today()}T1${6 - i}:18:00`,
      tags: ["Print", i === 0 ? "Damage" : "Orders"],
      account: {
        name: firms[i],
        detail: `Account since ${2020 + i}`,
        facts: [
          ["Tier", "Studio"],
          ["Orders", String(i + 8)],
          ["Paid", money(310 + i * 60)],
        ],
        events: ["Print order", "Proof accepted", "Brief received"].map((s, j) => [
          s,
          dayMonth(addDays(today(), -2 * j - 1)),
          [Receipt, ClipboardCheck, FileText][j],
        ]),
      },
    })),
  );
  return (
    <SupportInbox
      label="help@estuary.example"
      groups={folders.map((label) => ({ label, messages: mail.filter((m) => m.folder === label) }))}
      schedule={["Today, 17:30", "Tomorrow, 09:00"]}
      triage={async (item, signal) => {
        await new Promise<void>((resolve, reject) => {
          const timer = setTimeout(resolve, 2400);
          signal.addEventListener(
            "abort",
            () => {
              clearTimeout(timer);
              reject(signal.reason);
            },
            { once: true },
          );
        });
        return { group: mail.find((m) => m.id === item.id)!.folder, reason: item.reason };
      }}
      onMove={(id, folder) => set((old) => old.map((m) => (m.id === id ? { ...m, folder } : m)))}
      onTags={(id, tags) => set((old) => old.map((m) => (m.id === id ? { ...m, tags } : m)))}
      onAccept={(ids, accepted) => set((old) => old.map((m) => (ids.includes(m.id) ? { ...m, accepted } : m)))}
      onCall={async (m) => {
        await navigator.clipboard.writeText(m.customer.phone!);
        toast.success(`Copied ${m.customer.phone} for your dialler`);
      }}
      rewrite={async (m, s, text) => {
        if (s === "short") return text.split(/(?<=[.!?])\s/)[0];
        if (s === "long") return text + "\n\nPlease keep this thread for any follow-up so we can track your order.";
        const prefix =
          s === "formal"
            ? `Dear ${m.customer.name},\n\n`
            : s === "warm"
              ? `Hi ${m.customer.name.split(" ")[0]},\n\nThanks for getting in touch. `
              : "";
        const body = m.draft.replace(/^Hello [^,]+,\n\n/, "");
        const offset = prefix.length + body.length - m.draft.length;
        return {
          text: prefix + body,
          facts: m.draftFacts?.map((f) => ({ ...f, start: f.start + offset, end: f.end + offset })),
        };
      }}
      onSend={(id) => set((old) => old.filter((m) => m.id !== id))}
    />
  );
}
