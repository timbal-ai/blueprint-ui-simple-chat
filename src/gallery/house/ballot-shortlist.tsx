import { BallotShortlist } from "@/house/access/ballot-shortlist";
import { toast } from "@/house/controls/toast";
import { num } from "@/house/format";

export default function BallotSample() {
  return (
    <BallotShortlist
      title="Winter team day"
      deadline="Closes Dec 29"
      initialVotes={["a", "a", "b"]}
      ideas={[
        { id: "a", label: "Coastal walk", detail: "Guided coastal trail and breakfast at West Pier · $58 each" },
        { id: "b", label: "Pottery class", detail: "Throw a bowl at Old Mill and choose a glaze · $95 each" },
        { id: "c", label: "Team cookery", detail: "Make pasta from scratch at Market Hall · $74 each" },
      ]}
      onSubmit={(votes) => {
        toast.success(`${num(votes.length)} votes counted`);
      }}
    />
  );
}
