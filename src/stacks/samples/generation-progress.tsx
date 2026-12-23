import { GenerationProgress } from "@/stacks/ui/generation-progress";

/** The output so far: the card shows its last lines live under the bar. */
const OUTPUT =
  "Atlas 4.2 is a release about speed. Search results now load as you type, about twice as fast on large workspaces. Saved views can be shared with a link, and exports no longer drop the last row when a";

export default function GenerationProgressSample() {
  return (
    <GenerationProgress
      title="Writing release notes"
      doneTitle="Release notes ready"
      status="generating"
      stage={1}
      progress={0.46}
      output={OUTPUT}
      tokens={412}
      elapsed={18}
      eta={14}
      onCancel={() => {}}
    />
  );
}
