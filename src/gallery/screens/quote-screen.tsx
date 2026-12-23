import QuoteAmounts from "@/gallery/house/amount-breakdown";
import { QuoteContact } from "@/gallery/house/pick-or-create";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Input } from "@/stacks/ui/input";
import { Textarea } from "@/stacks/ui/textarea";

import { quote } from "./quote-data";

/**
 * @job Prepare a service quote.
 * @see The client field, then the service and its cost.
 * @act Pick or add the studio this quote is for.
 */
export default function QuoteScreen() {
  return (
    <PageBody width="reading" className="gap-6">
      <ScreenHeader />
      <div className="grid min-w-0 items-start gap-4 border-b border-hairline pb-5 @md/page:grid-cols-2">
        <QuoteContact />
        <Input label={<span className="block pb-1.5 font-semibold text-ink-strong">{quote.ref}</span>} placeholder="ST-042" />
      </div>
      <QuoteAmounts />
      <Textarea label={quote.notes} placeholder={quote.noteHint} minRows={2} />
    </PageBody>
  );
}
