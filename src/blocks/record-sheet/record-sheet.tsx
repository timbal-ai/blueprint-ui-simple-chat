import type { ReactNode } from "react";

import { BlockStates } from "@/blocks/block-states";
import type { BlockStateProps } from "@/blocks/state";
import { Button } from "@/ui/button";
import { ChevronDown, ChevronUp } from "@/ui/icons";
import { Sheet, SheetContent } from "@/ui/sheet";
import { Skeleton } from "@/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";

export interface RecordSheetTab {
  id: string;
  label: string;
  content: ReactNode;
}

export interface RecordSheetProps extends BlockStateProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What the record is called: a name, a number. */
  title: string;
  /** One line under the title: what kind of thing it is, who owns it. */
  subtitle?: string;
  /** The record's state, as a `Badge`, beside the title. */
  status?: ReactNode;
  /** Views of the record. Leave it out and pass `children` for a single view. */
  tabs?: RecordSheetTab[];
  children?: ReactNode;
  /** Pinned under the body: the record's actions, the main one last. */
  footer?: ReactNode;
  /** Steps to the record above in the list without closing. Leave out at the first one. */
  onPrevious?: () => void;
  /** Steps to the record below in the list without closing. Leave out at the last one. */
  onNext?: () => void;
  /** 448, 512 or 768px wide from `md` up. */
  size?: "md" | "lg" | "xl";
}

/**
 * One record, opened beside the list it came from: read it, act on it, step
 * to the next, close it. The header stays while the body loads or fails. On a
 * phone it is the whole screen.
 *
 * @avoid A record that is the screen itself (its own route, an editor): that
 *   is the `record` archetype. A question with two answers: that is `Dialog`.
 * @example
 * <RecordSheet
 *   open={invoice !== undefined}
 *   onOpenChange={(open) => !open && setOpenId(null)}
 *   title={invoice?.number ?? ""}
 *   subtitle={invoice?.customer}
 *   status={<Badge tone="warning" dot>Overdue</Badge>}
 *   footer={<Button variant="primary">Send reminder</Button>}
 * >
 *   <DetailList items={fields} />
 * </RecordSheet>
 */
export function RecordSheet({
  open,
  onOpenChange,
  title,
  subtitle,
  status,
  tabs,
  children,
  footer,
  onPrevious,
  onNext,
  size = "md",
  loading,
  error,
}: RecordSheetProps) {
  const stepper =
    onPrevious || onNext ? (
      <>
        <Button variant="ghost" size="sm" iconOnly aria-label="Previous record" disabled={!onPrevious} onClick={onPrevious}>
          <ChevronUp />
        </Button>
        <Button variant="ghost" size="sm" iconOnly aria-label="Next record" disabled={!onNext} onClick={onNext}>
          <ChevronDown />
        </Button>
      </>
    ) : undefined;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        size={size}
        title={
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate">{title}</span>
            {status}
          </span>
        }
        description={subtitle}
        headerActions={stepper}
        footer={loading || error ? undefined : footer}
      >
        <BlockStates
          loading={loading}
          error={error}
          isEmpty={false}
          skeleton={
            <div className="flex flex-col gap-3 pt-2">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 flex-1" />
                </div>
              ))}
            </div>
          }
        >
          {tabs && tabs.length > 0 ? (
            <Tabs defaultValue={tabs[0].id}>
              <TabsList>
                {tabs.map((tab) => (
                  <TabsTrigger key={tab.id} value={tab.id}>
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {tabs.map((tab) => (
                <TabsContent key={tab.id} value={tab.id} className="pt-4">
                  {tab.content}
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            children
          )}
        </BlockStates>
      </SheetContent>
    </Sheet>
  );
}
