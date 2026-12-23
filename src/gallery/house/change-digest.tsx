import { ChangeDigest } from "@/house/delivery/change-digest";
export default function DigestSample() {
  return (
    <ChangeDigest
      label="Release journal · 2.6"
      release={{ context: "orbit/reports · since 2.5.1", heading: "2.6 · 22 Dec 2026", file: "RELEASES.md" }}
      entries={[
        {
          id: "PR 184",
          commit: "feat: export saved searches",
          author: "oli.m",
          label: "Download all results from a saved search as a CSV file.",
          section: "add",
        },
        {
          id: "PR 187",
          commit: "perf: reorder recent reports",
          author: "lia.v",
          label: "Reports now appear in order of last edit.",
          section: "change",
        },
        {
          id: "PR 190",
          commit: "fix: restore filter drafts",
          author: "yan.d",
          label: "Refreshing the report no longer clears unsaved filters.",
          section: "fix",
        },
        {
          id: "PR 193",
          commit: "feat: send weekly summary",
          author: "bea.s",
          label: "Schedule weekly summaries for your team.",
          section: "add",
        },
      ]}
    />
  );
}
