import { Button } from "@/stacks/ui/button";
import { Plus } from "@/house/icons";

export default function ButtonSample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button variant="primary" leadingIcon={<Plus />}>
        New project
      </Button>
      <Button variant="secondary">Export</Button>
      <Button variant="outline">Share</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="primary" loading>
        Saving
      </Button>
    </div>
  );
}
