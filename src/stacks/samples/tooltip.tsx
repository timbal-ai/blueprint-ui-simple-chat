import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { Tooltip } from "@/stacks/ui/tooltip";
import { Copy } from "@/house/icons";

export default function TooltipSample() {
  return (
    <div className="flex items-center gap-3">
      <Tooltip content="Duplicate invoice" shortcut={["⌘", "D"]}>
        <IconButton variant="outline" aria-label="Duplicate invoice">
          <Copy />
        </IconButton>
      </Tooltip>
      <Tooltip size="md" placement="bottom" title="Auto top-up" content="Adds 2,000 credits whenever the balance drops under 200.">
        <Button variant="secondary">Auto top-up</Button>
      </Tooltip>
    </div>
  );
}
