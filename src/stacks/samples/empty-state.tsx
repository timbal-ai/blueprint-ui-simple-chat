import { Plus } from "@/house/icons";
import { EmptyState } from "@/stacks/ui/empty-state";

export default function EmptyStateSample() {
  return (
    <EmptyState
      variant="no-results"
      meta="0 of 312 match"
      title="No invoices match these filters"
      description="Nothing is overdue for Halcyon Labs in March. Clear the filters to see all 312 invoices."
      primaryAction={{ label: "Clear filters", onClick: () => {} }}
      secondaryAction={{ label: "New invoice", icon: <Plus size={16} />, onClick: () => {} }}
    />
  );
}
