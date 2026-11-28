import { createContext, use, useId, useMemo, useState, type ComponentProps } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Tabs as TabsPrimitive } from "radix-ui";

import { tabsTransition } from "@/lib/motion";
import { cn } from "@/lib/utils";

const TabsContext = createContext<{ active: string | undefined; ruleId: string } | null>(null);

/**
 * Underline tabs (the platform's `TimbalUnderlineTabs`): the quiet strip for
 * a sheet or a record, where choosing a tab replaces the view below it. Every
 * tab is the same size and weight, selected or not; only the colour and the
 * 2px rule move, and the rule slides on the tabs recipe. To switch between
 * views of a page (a range, a mode) use `SegmentedControl` instead.
 *
 * Keyboard is the tabs pattern: arrows move and wrap, Home and End jump.
 */
function Tabs({ value, defaultValue, onValueChange, className, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
  const ruleId = useId();
  const [own, setOwn] = useState(defaultValue);
  const active = value ?? own;
  const context = useMemo(() => ({ active, ruleId }), [active, ruleId]);
  return (
    <TabsContext value={context}>
      <TabsPrimitive.Root
        data-slot="tabs"
        value={active}
        onValueChange={(next) => {
          setOwn(next);
          onValueChange?.(next);
        }}
        className={cn("flex min-w-0 flex-col", className)}
        {...props}
      />
    </TabsContext>
  );
}

function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "flex h-10 shrink-0 items-stretch gap-5 overflow-x-auto overflow-y-hidden border-b border-hairline",
        className,
      )}
      {...props}
    />
  );
}

function TabsTrigger({ className, children, value, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  const tabs = use(TabsContext);
  const reduce = useReducedMotion();
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      value={value}
      className={cn(
        "relative flex h-full shrink-0 items-center px-1.5 text-sm leading-none font-medium text-ink-tertiary outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) motion-reduce:transition-none hover:text-ink focus-visible:rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-45 data-[state=active]:text-ink",
        className,
      )}
      {...props}
    >
      {children}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5">
        {tabs?.active === value ? (
          <motion.span
            layoutId={tabs.ruleId}
            data-slot="tabs-rule"
            className="absolute inset-0 bg-ink"
            transition={tabsTransition(reduce)}
          />
        ) : null}
      </span>
    </TabsPrimitive.Trigger>
  );
}

function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("min-w-0 flex-1 outline-none focus-visible:shadow-(--shadow-focus)", className)}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
