import { useNavigate } from "react-router-dom";

import { words } from "@/house/locale";
import { PageFill } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { EmptyState } from "@/stacks/ui/empty-state";

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <PageFill width="full" className="items-center justify-center">
      <ScreenHeader title={words.shell.notFound} />
      <EmptyState
        variant="no-results"
        title={words.shell.notFoundTitle}
        description={words.shell.notFoundText}
        primaryAction={{ label: words.shell.goHome, onClick: () => navigate("/") }}
      />
    </PageFill>
  );
}
