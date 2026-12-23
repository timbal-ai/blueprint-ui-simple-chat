import { MultiLine, type LineSeries } from "@/house/controls/multi-line";

const WEEKS = ["Jan 5", "Jan 12", "Jan 19", "Jan 26", "Feb 2", "Feb 9", "Feb 16", "Feb 23", "Mar 2", "Mar 9", "Mar 16", "Mar 23"];

const CHANNELS: LineSeries[] = [
  {
    id: "organic",
    label: "Organic",
    values: [412, 438, 451, 470, 466, 502, 531, 548, 540, 587, 612, 640],
    previous: [380, 392, 401, 415, 428, 431, 455, 470, 468, 489, 503, 522],
  },
  {
    id: "paid",
    label: "Paid",
    values: [268, 274, 259, 281, 302, 296, 318, 305, 327, 341, 336, 352],
    previous: [241, 250, 262, 255, 270, 284, 279, 291, 300, 296, 312, 318],
  },
  {
    id: "referral",
    label: "Referral",
    values: [121, 118, 134, 140, 138, 152, 149, 163, 171, 168, 182, 190],
    previous: [104, 110, 108, 119, 125, 122, 131, 137, 135, 144, 150, 149],
  },
];

export default function MultiLineSample() {
  return (
    <div className="w-full max-w-2xl">
      <MultiLine title="Orders by channel" description="Weekly, past 12 weeks" series={CHANNELS} labels={WEEKS} />
    </div>
  );
}
