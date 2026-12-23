const marks = { bold: "**", italic: "_", strike: "~~", code: "`", link: "[" };
const blocks = { paragraph: "", heading: "## ", quote: "> ", list: "- ", ordered: "1. ", task: "- [ ] " };
export type FormatAction = keyof typeof marks | keyof typeof blocks;
export interface MarkdownSelection { value: string; start: number; end: number }

export function formatMarkdown({ value, start, end }: MarkdownSelection, action: FormatAction): MarkdownSelection {
  if (action in blocks) {
    const first = value.lastIndexOf("\n", start - 1) + 1;
    const last = value.indexOf("\n", end);
    const lines = value.slice(first, last < 0 ? undefined : last).split("\n");
    const prefix = blocks[action as keyof typeof blocks];
    const remove = lines.every(line => action === "ordered" ? /^\d+\. /.test(line) : line.startsWith(prefix));
    const next = lines.map((line, i) => {
      const text = line.replace(/^(?:#{1,6} |> |[-*] (?:\[[ xX]\] )?|\d+\. )/, "");
      return remove ? text : (action === "ordered" ? `${i + 1}. ` : prefix) + text;
    }).join("\n");
    const cursor = first + next.length;
    return { value: value.slice(0, first) + next + (last < 0 ? "" : value.slice(last)), start: start === end ? cursor : first, end: cursor };
  }
  const left = marks[action as keyof typeof marks];
  const right = action === "link" ? "](https://)" : left;
  const before = value.slice(0, start);
  const after = value.slice(end);
  const selected = value.slice(start, end);
  const close = action === "link" ? after.match(/^\]\([^)]*\)/)?.[0] : right;
  if (before.endsWith(left) && close && after.startsWith(close)) {
    return { value: before.slice(0, -left.length) + selected + after.slice(close.length), start: start - left.length, end: end - left.length };
  }
  if (selected.startsWith(left) && selected.endsWith(right) && selected.length >= left.length + right.length) {
    return { value: before + selected.slice(left.length, -right.length) + after, start, end: end - left.length - right.length };
  }
  return { value: before + left + selected + right + after, start: start + left.length, end: end + left.length };
}

export function continueList({ value, start, end }: MarkdownSelection): MarkdownSelection | null {
  const line = value.slice(0, start).split("\n").at(-1)!;
  const match = /^(\s*)(?:([-*+]) |(\d+)\. )(\[[ xX]\] )?(.*)$/.exec(line);
  if (!match) return null;
  const [, indent, bullet, number, task, content] = match;
  const prefix = `\n${indent}${bullet ?? `${Number(number) + 1}.`} ${task ? "[ ] " : ""}`;
  const before = content ? value.slice(0, start) + prefix : value.slice(0, start - line.length);
  return { value: before + value.slice(end), start: before.length, end: before.length };
}
