import { OrgChart } from "@/house/list/org-chart";

export default function Sample() {
  return (
    <OrgChart
      label="Studio team"
      initialCollapsed={["4"]}
      people={[
        {
          id: "1",
          name: "Celia Mann",
          role: "Studio director",
          reports: [
            {
              id: "2",
              name: "Jo Kim",
              role: "Creative lead",
              reports: [
                { id: "5", name: "Alba Vega", role: "Art director" },
                { id: "6", name: "Nico Ellis", role: "Illustrator" },
              ],
            },
            { id: "3", name: "Eric Nash", role: "Producer" },
            {
              id: "4",
              name: "Lina Torres",
              role: "Editorial lead",
              reports: [
                { id: "7", name: "Zoe Chen", role: "Copy editor" },
                { id: "8", name: "Tom Ellis", role: "Writer" },
              ],
            },
          ],
        },
      ]}
    />
  );
}
