import { WaitingQueue } from "@/house/delivery/waiting-queue";

export default function WaitingSample() {
  return (
    <WaitingQueue
      label="Your reviews"
      now="2026-12-23T12:00:00Z"
      targetMinutes={480}
      items={[
        {
          id: "216",
          label: "Prevent duplicate receipts",
          author: "Ema Reva",
          detail: "+42 −8",
          at: "2026-12-23T10:18:00Z",
          review: "The payment key now survives a browser refresh. Check the repeated submit case.",
        },
        {
          id: "208",
          label: "Stream large exports",
          author: "Pau Mes",
          detail: "+138 −31",
          at: "2026-12-22T21:20:00Z",
          review: "Exports now stream in batches of 500 rows. Check memory use when cancelling a download.",
        },
        {
          id: "213",
          label: "Retry expired uploads",
          author: "Aina Rey",
          detail: "Storage checks failed",
          at: "2026-12-23T05:40:00Z",
          review: "The runner timed out during a multipart upload. Look at the retry policy.",
        },
        {
          id: "219",
          label: "Keep filters on return",
          author: "Max Lino",
          detail: "+32 −11",
          at: "2026-12-23T11:15:00Z",
          review: "The search now reads filters from the URL after opening an order.",
        },
        {
          id: "215",
          label: "Index archived projects",
          author: "Una Sol",
          detail: "+96 −37",
          at: "2026-12-23T07:10:00Z",
          review: "Review the migration order before enabling the new index.",
        },
      ]}
      personal="You this week · 12 of 16 reviewed"
      pace={{ label: "Team · last 7 days", value: "48 reviews · 3 h median wait", history: [4, 6, 5, 9, 6, 8, 10] }}
    />
  );
}
