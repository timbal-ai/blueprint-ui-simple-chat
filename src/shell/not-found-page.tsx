import { Link } from "react-router-dom";

import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-6 text-center sm:px-6">
      <ScreenHeader title="Not found" />
      <p className="text-ink-secondary">This page doesn't exist.</p>
      <Button asChild>
        <Link to="/">Go home</Link>
      </Button>
    </div>
  );
}
