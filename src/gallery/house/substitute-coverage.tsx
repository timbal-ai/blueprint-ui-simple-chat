import { SubstituteCoverage } from "@/house/planning/substitute-coverage";
import { toast } from "@/house/controls/toast";
const teachers = ["Zoe Carey", "Ian Ríos", "Lu Sun"].map((name, i) => ({
  name,
  id: name,
  subjects: [i === 2 ? "Music" : "Science"],
  lessons: [
    [9, 10, 12],
    [10, 11],
    [9, 12],
  ][i].map((start) => ({ start, end: start + 1, label: i === 1 ? "Ecology · Lab C" : "Year 8" })),
}));
export default function Sample() {
  return (
    <SubstituteCoverage
      label="Lesson cover · Birch Academy"
      date="2027-02-05"
      lesson="Earth systems"
      subject="Science"
      reason="Lab B · Nell Reed is on leave"
      start={11}
      end={12}
      teachers={teachers}
      onAssign={(id) => {
        toast(`${id} added to the timetable`);
      }}
    />
  );
}
