import { IconButton } from "@/stacks/ui/icon-button";
import { Bell, Plus, Search, Settings } from "@/house/icons";

export default function IconButtonSample() {
  return (
    <div className="flex items-center justify-center gap-3">
      <IconButton aria-label="Notifications, 3 unread" indicator>
        <Bell />
      </IconButton>
      <IconButton aria-label="Search orders" variant="outline">
        <Search />
      </IconButton>
      <IconButton aria-label="Workspace settings" variant="soft" shape="square">
        <Settings />
      </IconButton>
      <IconButton aria-label="New invoice" variant="solid">
        <Plus />
      </IconButton>
    </div>
  );
}
