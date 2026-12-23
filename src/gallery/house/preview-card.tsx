import { Avatar } from "@/stacks/ui/avatar";
import { PreviewCard } from "@/house/overlay/preview-card";
import { time } from "@/house/format";

export default function PreviewSample() {
  return <div className="text-center text-body text-ink-secondary">
    Assigned to <PreviewCard label="Dispatcher" trigger={<span className="text-ink">Alba Roca</span>}>
      <div className="flex items-center gap-3">
        <Avatar name="Alba Roca" size="md" />
        <div><p className="font-medium">Alba Roca</p><p className="text-ink-secondary">Dispatch · Evening shift</p></div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3">
        <span className="text-ink-secondary">On call until {time("2026-12-01T19:00:00Z")}</span>
        <a className="font-medium underline underline-offset-4" href="mailto:alba@example.com">Email Alba</a>
      </div>
    </PreviewCard>
  </div>;
}
