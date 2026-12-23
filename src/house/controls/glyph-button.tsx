import type { ComponentProps } from "react";

import { IconButton } from "@/stacks/ui/icon-button";
import { Tooltip } from "@/stacks/ui/tooltip";

export interface GlyphButtonProps extends Omit<ComponentProps<typeof IconButton>, "aria-label"> {
  /** The act in words: read aloud, and shown after a moment under the pointer. */
  label: string;
}

/**
 * An act its picture says by itself (mail, call, copy, previous, next, more,
 * close, download), beside the thing it acts on. An act that decides, pays,
 * sends or creates keeps its words: that is `Button`.
 */
export function GlyphButton({ label, variant = "outline", shape = "circle", size = "md", ...props }: GlyphButtonProps) {
  return (
    <Tooltip content={label}>
      <IconButton aria-label={label} variant={variant} shape={shape} size={size} {...props} />
    </Tooltip>
  );
}
