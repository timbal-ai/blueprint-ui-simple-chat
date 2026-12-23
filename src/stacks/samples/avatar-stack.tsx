import { AvatarStack, type AvatarStackPerson } from "@/stacks/ui/avatar-stack";

// Without a `src` a face shows the first letter of the name. `meta` is the second line of its tooltip.
const PEOPLE: AvatarStackPerson[] = [
  { id: "clara", name: "Clara Sutton", meta: "Owner" },
  { id: "marcus", name: "Marcus Reed", meta: "Editing" },
  { id: "priya", name: "Priya Raman", meta: "Viewing" },
  { id: "kenji", name: "Kenji Sato", meta: "Viewing" },
  { id: "sofia", name: "Sofia Alvarez" },
  { id: "felix", name: "Felix Yoon" },
  { id: "nora", name: "Nora Kim" },
];

export default function AvatarStackSample() {
  return <AvatarStack people={PEOPLE} max={4} size={32} aria-label="7 people in the Q2 roadmap" />;
}
