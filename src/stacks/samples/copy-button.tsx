import { CopyButton } from "@/stacks/ui/copy-button";

const INSTALL_COMMAND = "npm install @northwind/billing-sdk";

export default function CopyButtonSample() {
  return (
    <div className="flex items-center justify-center gap-3">
      <CopyButton value={INSTALL_COMMAND} label="Copy command" variant="secondary" />
      <CopyButton value={INSTALL_COMMAND} aria-label="Copy install command" />
    </div>
  );
}
