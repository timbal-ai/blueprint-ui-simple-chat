import { BallotShortlist } from "@/house/access/ballot-shortlist";
import { toast } from "@/house/controls/toast";
import { num } from "@/house/format";

export default function BallotSample() {
  return <BallotShortlist title="Spring offsite" ideas={[
    { id: "a", label: "Coastal walk", detail: "West pier · Morning" },
    { id: "b", label: "Pottery class", detail: "Old mill · Afternoon" },
    { id: "c", label: "Team cookery", detail: "Market hall · Evening" },
  ]} onSubmit={(votes) => { toast.success(`${num(votes.length)} votes counted`); }} />;
}
