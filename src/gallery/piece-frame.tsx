import { Component, type ErrorInfo, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { EmptyState } from "@/stacks/ui/empty-state";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Skeleton } from "@/stacks/ui/skeleton";

export type FrameWidth = "full" | "tablet" | "phone";

const WIDTHS: { value: FrameWidth; label: string }[] = [
  { value: "full", label: "Full" },
  { value: "tablet", label: "768" },
  { value: "phone", label: "375" },
];
const MAX: Record<FrameWidth, string> = { full: "max-w-none", tablet: "max-w-3xl", phone: "max-w-94" };

/** The header's switch between the frame's widths. */
export function WidthSwitch({ value, onChange }: { value: FrameWidth; onChange: (width: FrameWidth) => void }) {
  return <SegmentedControl aria-label="Frame width" size="sm" options={WIDTHS} value={value} onValueChange={(next) => onChange(next as FrameWidth)} />;
}

/**
 * A piece running in a frame that can be narrowed to a tablet or a phone,
 * with its loading and its failure said in the frame. `contain-layout` keeps
 * what the piece pins to the window (a toast, a drawer) inside it.
 */
export function PieceFrame({
  slug,
  width,
  state,
  error,
  children,
}: {
  slug: string;
  width: FrameWidth;
  state: "loading" | "error" | "ready";
  error?: Error;
  children?: ReactNode;
}) {
  return (
    <div
      data-stack-frame={slug}
      data-stack-state={state}
      // Layout containment creates a stacking context. Keep an open menu
      // above the positioned lines of the code sample below the frame.
      className={cn("mx-auto w-full rounded-xl border border-hairline bg-background contain-layout has-[.menu-face]:z-20", MAX[width])}
    >
      {state === "loading" ? (
        <div className="p-6">
          <Skeleton height={256} radius={12} />
        </div>
      ) : state === "error" ? (
        <EmptyState variant="error" title="This piece failed to load" description={error?.message} className="min-h-64" />
      ) : (
        <Boundary key={slug} slug={slug}>
          {children}
        </Boundary>
      )}
    </div>
  );
}

/** A piece that throws says so in its own frame, and the page around it stays. */
class Boundary extends Component<{ slug: string; children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[gallery] ${this.props.slug} threw while rendering`, error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div data-stack-crash={this.props.slug}>
        <EmptyState variant="error" title="This piece threw while rendering" description={this.state.error.message} className="min-h-64" />
      </div>
    );
  }
}
