import { Link } from "react-router-dom";

import { Button } from "@/ui/button";
import { Layers } from "@/ui/icons";
import { EmptyState } from "@/ui/state";

/**
 * What `/` shows until the product has its first screen. Decide that screen in
 * `DESIGN.md` (`registry/INDEX.md` says how), build it in `src/pages/`, point
 * the index route at it and delete this file.
 *
 * @job        replace this screen with the product's first job
 * @archetype  none
 * @why        the blueprint ships without a product
 */
export default function PlaceholderPage() {
  return (
    <div data-slot="page" className="flex min-h-0 flex-1 items-center justify-center">
      <EmptyState
        icon={<Layers />}
        title="No first screen yet"
        description="This is where the product opens. Until it has a screen of its own, the chat is ready."
        action={
          <Button asChild>
            <Link to="/chat">Open chat</Link>
          </Button>
        }
      />
    </div>
  );
}
