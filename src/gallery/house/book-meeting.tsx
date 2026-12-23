import { BookMeeting } from "@/house/planning/book-meeting";
import { toast } from "@/house/controls/toast";
import { addDays } from "@/house/format";
const slots = Array.from({ length: 42 }, (_, i) => i)
  .filter((i) => i % 7 < 4)
  .flatMap((i) =>
    ["08:00", "08:30", "09:00", "09:30", "10:00", "11:30", "13:00", "13:30", "14:00", "15:00", "16:00"]
      .filter((_, j) => (i + j) % 6 !== 0)
      .map((time, j) => ({ start: `${addDays("2027-02-01", i)}T${time}:00Z`, length: [60, 30, 20, 40][(i + j) % 4] })),
  );
export default function Sample() {
  return (
    <BookMeeting
      host="Sana Ali"
      role="Design lead · Firth"
      title="Portfolio review"
      description="Bring a recent project. We’ll discuss your approach and choose one area to refine."
      location="Video call"
      hostZone="Europe/Dublin"
      policy="Reschedule up to a day ahead."
      zones={["America/Halifax", "Europe/Dublin", "Europe/Madrid", "Asia/Seoul", "Pacific/Auckland"]}
      lengths={[30, 20, 40]}
      slots={slots}
      onMove={(_, next) => {
        toast(`Updated the invitation for ${next.name}`);
      }}
      onCancel={(guest) => {
        toast(`Cancelled the invitation for ${guest.name}`);
      }}
      onBook={(guest) => {
        toast(`Reserved for ${guest.name}`);
      }}
    />
  );
}
