import type { ReactNode } from "react";

/** Something went wrong fetching or saving. `onRetry` adds "Try again". */
export interface BlockError {
  message: string;
  onRetry?: () => void;
}

/** What a block says when there is nothing to show. */
export interface BlockEmpty {
  title: string;
  description?: string;
  /** One way out: usually the button that creates the first item, or clears the filters. */
  action?: ReactNode;
}

/**
 * The three states every block has besides its content. A block never fetches:
 * the page passes data in, and these alongside it.
 *
 *   loading  the skeleton of the block's own shape, never a spinner
 *   error    replaces the content; takes precedence over `loading`
 *   empty    shown when there are no items and the block is neither loading nor failed
 */
export interface BlockStateProps {
  loading?: boolean;
  error?: BlockError | null;
  empty?: BlockEmpty;
}
