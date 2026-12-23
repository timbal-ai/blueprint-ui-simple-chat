import { useEffect, useState } from "react";

import { Button } from "@/stacks/ui/button";
import { ContentResolve } from "@/stacks/ui/content-resolve";

export default function ContentResolveSample() {
  const [loading, setLoading] = useState(true);

  // Stands in for the model: the summary is ready a moment after it is asked for.
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-4">
      {/* The real content is rendered while loading too: the skeleton bars are measured from it. */}
      <ContentResolve className="w-full" loading={loading} label="Writing the summary">
        <div className="flex flex-col gap-3 text-sm text-ink-secondary">
          <h3 className="font-medium text-ink">Renewal call with Brightside Dental</h3>
          <p>Dr. Amara Osei wants to renew for two more years and add the Leeds clinic in May. The price stays at $960 a month per site.</p>
          <p>Two things are open: a data export for their accountant, due March 20, and a decision on the text message add-on.</p>
        </div>
      </ContentResolve>
      <Button variant="secondary" disabled={loading} onClick={() => setLoading(true)}>
        Regenerate
      </Button>
    </div>
  );
}
