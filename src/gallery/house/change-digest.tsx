import { ChangeDigest } from "@/house/delivery/change-digest";

export default function DigestSample() {
  return (
    <ChangeDigest label="Release notes · 2.6" className="mx-auto w-full max-w-xl"
      entries={[
        { id: "PR 184", label: "Export a saved search as CSV", section: "add" },
        { id: "PR 187", label: "Sort reports by last edit", section: "change" },
        { id: "PR 190", label: "Keep draft filters after refresh", section: "fix" },
        { id: "PR 193", label: "Update test fixtures", section: "omit" },
      ]}
    />
  );
}
