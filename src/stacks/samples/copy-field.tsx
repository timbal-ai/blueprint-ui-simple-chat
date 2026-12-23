import { CopyField } from "@/stacks/ui/copy-field";

export default function CopyFieldSample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <CopyField label="Invite link" value="https://northwind.app/invite/7f3k-q2mx-9dtw" display="northwind.app/invite/7f3k-q2mx-9dtw" />
      <CopyField label="API key" content="secret" value="nw_live_4f9c2b7d1e8a46c3b05da9Xq" />
    </div>
  );
}
