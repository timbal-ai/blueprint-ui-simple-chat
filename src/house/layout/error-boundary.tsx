import { Component, type ErrorInfo, type ReactNode } from "react";

interface BoundaryProps {
  children: ReactNode;
  /** Drawn in place of the children after a failure; `retry` draws them again. */
  fallback: (retry: () => void) => ReactNode;
  /** Changing it clears the failure: the next screen is drawn fresh. */
  resetKey?: string;
  /** Named in the console with the failure: `page`, `artifact`. */
  name?: string;
}

interface BoundaryState {
  failed: boolean;
  key: string | undefined;
}

/**
 * Keeps a render failure where it happened: the part that threw shows its
 * own error with a retry, and the rest of the screen stays. Without one,
 * React unmounts the whole app.
 */
export class ErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false, key: this.props.resetKey };

  static getDerivedStateFromError(): Partial<BoundaryState> {
    return { failed: true };
  }

  static getDerivedStateFromProps(props: BoundaryProps, state: BoundaryState): Partial<BoundaryState> | null {
    return props.resetKey !== state.key ? { failed: false, key: props.resetKey } : null;
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error(`[${this.props.name ?? "app"}] render failed`, error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return this.props.fallback(() => this.setState({ failed: false }));
  }
}
