import { Clock } from "@/house/icons";
import { Badge } from "@/stacks/ui/badge";

export default function BadgeSample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="success" dot>
        Paid
      </Badge>
      <Badge tone="warning" variant="outline" icon={<Clock />}>
        Due in 3 days
      </Badge>
      <Badge tone="danger" variant="solid">
        Overdue
      </Badge>
      <Badge tone="pro">Pro</Badge>
    </div>
  );
}
