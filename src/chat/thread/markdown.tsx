import { memo, type ComponentPropsWithoutRef } from "react";
import { MarkdownTextPrimitive, unstable_memoizeMarkdownComponents as memoizeComponents, useIsMarkdownCodeBlock } from "@assistant-ui/react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";

import remarkMath from "@/lib/remark-math";
import { isLocalImage, safeHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";

/**
 * The model's text, as markdown. The thread draws this instead of the
 * runtime's `MarkdownText`, whose code blocks turn a ```timbal or
 * ```timbal-artifact fence into a live artifact (an `html` one into a frame
 * that runs as the app) and set Shiki's output as raw HTML. Here a fence is
 * always code: only a tool's result can put an artifact in the thread.
 *
 * Raw HTML in the text stays text: nothing parses it. A link is followed
 * only when `safeHref` allows it, in a new tab with no opener. An image loads
 * only from this origin or inline; a remote one is a link to it, so drawing a
 * reply never calls another host. Code and tables wrap inside the column.
 */

const REMARK = [remarkGfm, remarkMath];
const REHYPE = [rehypeKatex];

function Link({ href, children, className, ...props }: ComponentPropsWithoutRef<"a">) {
  const safe = safeHref(href);
  if (!safe) return <span className={className}>{children}</span>;
  return (
    <a {...props} href={safe} target="_blank" rel="noopener noreferrer" className={cn("aui-md-a font-medium underline underline-offset-2", className)}>
      {children}
    </a>
  );
}

function Picture({ src, alt, className }: ComponentPropsWithoutRef<"img">) {
  const address = typeof src === "string" ? src : undefined;
  if (isLocalImage(address)) {
    return <img src={address} alt={alt ?? ""} loading="lazy" className={cn("my-3 h-auto max-w-full rounded-lg border border-hairline", className)} />;
  }
  const safe = safeHref(address);
  if (!safe) return alt ? <span className="text-ink-secondary">{alt}</span> : null;
  return (
    <a href={safe} target="_blank" rel="noopener noreferrer" className="aui-md-a font-medium underline underline-offset-2">
      {alt || safe}
    </a>
  );
}

function Code({ className, ...props }: ComponentPropsWithoutRef<"code">) {
  const block = useIsMarkdownCodeBlock();
  return <code className={cn(block ? "font-mono" : "rounded-md bg-fill px-1 py-0.5 font-mono text-xs", className)} {...props} />;
}

const COMPONENTS = memoizeComponents({
  a: Link,
  img: Picture,
  code: Code,
  // A reply's headings are not the page's title: `#` is drawn as the thread's own heading, never as an `h1`.
  h1: ({ className, ...props }: ComponentPropsWithoutRef<"h1">) => <h2 className={cn("mt-5 mb-2 text-sm font-semibold first:mt-0", className)} {...props} />,
  h2: ({ className, ...props }: ComponentPropsWithoutRef<"h2">) => <h2 className={cn("mt-5 mb-2 text-sm font-semibold first:mt-0", className)} {...props} />,
  h3: ({ className, ...props }: ComponentPropsWithoutRef<"h3">) => <h3 className={cn("mt-4 mb-1.5 text-sm font-semibold first:mt-0", className)} {...props} />,
  h4: ({ className, ...props }: ComponentPropsWithoutRef<"h4">) => <h4 className={cn("mt-3 mb-1 text-sm font-medium first:mt-0", className)} {...props} />,
  p: ({ className, ...props }: ComponentPropsWithoutRef<"p">) => <p className={cn("my-3 leading-relaxed first:mt-0 last:mb-0", className)} {...props} />,
  ul: ({ className, ...props }: ComponentPropsWithoutRef<"ul">) => <ul className={cn("my-3 list-disc space-y-1 pl-5", className)} {...props} />,
  ol: ({ className, ...props }: ComponentPropsWithoutRef<"ol">) => <ol className={cn("my-3 list-decimal space-y-1 pl-5", className)} {...props} />,
  li: ({ className, ...props }: ComponentPropsWithoutRef<"li">) => <li className={cn("leading-relaxed", className)} {...props} />,
  blockquote: ({ className, ...props }: ComponentPropsWithoutRef<"blockquote">) => <blockquote className={cn("my-3 border-l-2 border-hairline pl-3 text-ink-secondary", className)} {...props} />,
  hr: ({ className, ...props }: ComponentPropsWithoutRef<"hr">) => <hr className={cn("my-4 border-hairline", className)} {...props} />,
  table: ({ className, ...props }: ComponentPropsWithoutRef<"table">) => (
    <div className="my-3 w-full rounded-lg border border-hairline">
      <table className={cn("w-full border-collapse text-body", className)} {...props} />
    </div>
  ),
  th: ({ className, ...props }: ComponentPropsWithoutRef<"th">) => (
    <th className={cn("border-b border-hairline px-3 py-2 text-left align-bottom text-xs font-medium wrap-break-word text-ink-secondary", className)} {...props} />
  ),
  td: ({ className, ...props }: ComponentPropsWithoutRef<"td">) => <td className={cn("border-b border-hairline px-3 py-2 align-top wrap-break-word", className)} {...props} />,
  pre: ({ className, ...props }: ComponentPropsWithoutRef<"pre">) => (
    <pre className={cn("my-3 rounded-lg bg-surface-sunken p-3 text-xs leading-relaxed whitespace-pre-wrap wrap-break-word", className)} {...props} />
  ),
});

/** The `Text` part of an answer. */
export const MarkdownText = memo(function MarkdownText() {
  return <MarkdownTextPrimitive remarkPlugins={REMARK} rehypePlugins={REHYPE} components={COMPONENTS} className="aui-md min-w-0 text-sm text-ink" />;
});
