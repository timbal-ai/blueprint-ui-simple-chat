/** A catalogue line with its `backticked` names set as code. */
export function InlineCode({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, index) =>
        index % 2 === 1 ? (
          <code key={index} className="rounded-sm bg-fill px-1 font-mono text-xs text-ink">
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}
