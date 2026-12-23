import { OrgDirectory } from "@/house/list/org-directory";
import { team } from "./people-data";
export default function DirectorySample() {
  const cities = [
    ["Paris", "Europe/Paris"],
    ["Porto", "Europe/Lisbon"],
    ["Chicago", "America/Chicago"],
    ["Kyoto", "Asia/Tokyo"],
    ["Vancouver", "America/Vancouver"],
  ];
  return (
    <OrgDirectory
      now={new Date().toISOString()}
      initialId="2"
      people={team.map((name, i) => ({
        name,
        id: String(i),
        manager: i === 0 ? undefined : String([0, 0, 1, 2, 2, 2, 1, 0, 7, 7, 7, 0, 11, 11, 11, 11, 0, 16, 16, 16][i]),
        team: i === 0 ? "Office" : i < 7 ? "Print" : i < 11 ? "Art" : i < 16 ? "Editorial" : "Sales",
        role: [
          "Director",
          "Print lead",
          "Shift lead",
          "Operator",
          "Finisher",
          "Binder",
          "Proofreader",
          "Art lead",
          "Illustrator",
          "Stylist",
          "Designer",
          "Chief editor",
          "Writer",
          "Editor",
          "Researcher",
          "Translator",
          "Sales lead",
          "Partner rep",
          "Analyst",
          "Planner",
        ][i],
        zone: cities[i % 5][1],
        location: cities[i % 5][0],
        start: `202${i % 6}-03-03`,
        email: name.split(" ")[0].toLowerCase() + "@estuary.example",
      }))}
    />
  );
}
