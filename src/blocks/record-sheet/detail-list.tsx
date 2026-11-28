import { useEffect, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Check, Copy } from "@/ui/icons";

export interface DetailListItem {
  label: string;
  /** The value. Nothing (null, undefined, "") shows as a quiet dash. */
  value: ReactNode;
  /** Text to put on the clipboard. Adds a copy control that shows on hover and focus. */
  copyText?: string;
}

export interface DetailListProps {
  items: DetailListItem[];
  /** Two columns of pairs from `sm` up, for a wide sheet or a page aside with many fields. */
  columns?: 1 | 2;
  className?: string;
}

/**
 * The fields of one record as label and value pairs: quiet labels on the
 * left, values in ink, a dash where there is none. For the body of a
 * `RecordSheet` or the aside of a `record` page.
 *
 * @avoid Many records side by side: that is `DataTable`. Editable fields:
 *   that is `FormSection`.
 * @example
 * <DetailList
 *   items={[
 *     { label: "Customer", value: invoice.customer },
 *     { label: "Reference", value: invoice.reference, copyText: invoice.reference },
 *     { label: "Due", value: formatDate(invoice.due) },
 *   ]}
 * />
 */
export function DetailList({ items, columns = 1, className }: DetailListProps) {
  return (
    <dl data-slot="detail-list" className={cn("grid gap-x-8", columns === 2 && "sm:grid-cols-2", className)}>
      {items.map((item) => {
        const blank = item.value === null || item.value === undefined || item.value === "";
        return (
          <div key={item.label} className="group/detail flex min-h-9 items-center gap-3 border-b border-hairline py-1.5 last:border-0">
            <dt className="w-28 shrink-0 text-sm text-ink-tertiary sm:w-32">{item.label}</dt>
            <dd className={cn("min-w-0 flex-1 truncate text-sm", blank ? "text-ink-tertiary" : "text-ink")}>
              {blank ? "–" : item.value}
            </dd>
            {item.copyText ? <CopyValue label={item.label} text={item.copyText} /> : null}
          </div>
        );
      })}
    </dl>
  );
}

function CopyValue({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <>
      <Button
        variant="ghost"
        size="xs"
        iconOnly
        aria-label={`Copy ${label.toLowerCase()}`}
        className="opacity-0 group-hover/detail:opacity-100 focus-visible:opacity-100"
        onClick={() => {
          navigator.clipboard.writeText(text).then(
            () => setCopied(true),
            (reason: unknown) => console.error("[detail-list] could not copy", reason),
          );
        }}
      >
        <span key={String(copied)} data-slot="text-swap" className="flex">
          {copied ? <Check /> : <Copy />}
        </span>
      </Button>
      <span role="status" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  );
}
