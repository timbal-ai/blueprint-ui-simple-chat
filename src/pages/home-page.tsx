import { useNavigate } from "react-router-dom";

import { config } from "@/app/config";
import { PageFill } from "@/shell/page-body";
import { EmptyState } from "@/stacks/ui/empty-state";

/**
 * The blueprint's placeholder, not a product screen. It holds the place of
 * the product's start: a `StartPage` with the scene and the cards of this work,
 * composed from the closest example in `src/gallery/starts`
 * (`registry/starts.md`). `design:check` says so while it is here.
 *
 * @placeholder
 * @job Hold the place of the first job until it is decided in DESIGN.md.
 * @see The empty state, which says it is the blueprint's placeholder.
 * @act None: the first job's screen replaces it.
 */
export default function HomePage() {
  const navigate = useNavigate();
  return (
    <PageFill width="full" className="items-center justify-center">
      <EmptyState
        variant="first-use"
        title="Blueprint placeholder"
        description="Replace this page with the product's start: registry/starts.md."
        primaryAction={config.showcase ? { label: "Open the house shelf", onClick: () => navigate("/gallery/house") } : undefined}
      />
    </PageFill>
  );
}
