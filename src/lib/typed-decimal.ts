/**
 * The dot of a numeric keypad, in a language that writes decimals with a comma. There "1.234" is a
 * thousand and "20.50" can only be twenty and a half, but a field that groups while it is typed in shows
 * the first on the way to the second. So a dot is the decimal mark while at most two digits follow it, and
 * only if it was typed or pasted as such: what is left of "1.234" after deleting its last digit is 123.
 *
 * A currency of three decimals writes "20.500", which on screen reads as twenty thousand. There a typed dot
 * is the decimal mark with as many digits as the currency has, and the field shows `decimal` from that key on.
 */

/** A dot the field itself wrote as grouping always has three digits after it. */
const PENDING = /\.\d{0,2}$/;

function decimalDot(text: string, before: string, decimal: string, digits: number) {
  // What the two texts share at each end was left alone; the edit is what lies between.
  const shorter = Math.min(text.length, before.length);
  let start = 0;
  while (start < shorter && text[start] === before[start]) start++;
  let end = 0;
  while (end < shorter - start && text[text.length - 1 - end] === before[before.length - 1 - end]) end++;
  const means = (at: number, fraction: string) => {
    const whole = text.slice(0, at);
    return fraction.length <= 2 || (fraction.length <= digits && !whole.includes(".")) || !/[1-9]/.test(whole);
  };

  const pending = before.includes(decimal) ? -1 : before.search(PENDING);
  if (pending >= 0 && (pending < start || pending >= before.length - end)) {
    const at = pending < start ? pending : pending + text.length - before.length;
    return means(at, text.slice(at + 1).replace(/\D/g, "")) ? at : -1;
  }
  const at = text.lastIndexOf(".");
  if (at < start || at >= text.length - end) return -1;
  // A comma already in the field, or after the dot, is the decimal mark. One pasted before it groups: "1,234.56".
  const comma = text.lastIndexOf(decimal);
  if (comma >= 0 && (comma < start || comma > at)) return -1;
  const fraction = /^(\d*)\D*$/.exec(text.slice(at + 1))?.[1];
  return fraction !== undefined && means(at, fraction) ? at : -1;
}

/**
 * `text` with the dot that was meant as the decimal mark written as `decimal`, every character in its place,
 * or `text` itself when it has none. `before` is what the field showed until this edit; for a text that is
 * not an edit, itself, and for one that replaces the whole field, "". `digits` is how many decimals it takes.
 */
export function readTypedDot(text: string, before: string, decimal: string, digits = 2) {
  if (decimal === ".") return text;
  const at = decimalDot(text, before, decimal, digits);
  if (at < 0) return text;
  return text.slice(0, at).replaceAll(decimal, " ") + decimal + text.slice(at + 1).replaceAll(decimal, " ");
}

/** Whether a field of `digits` decimals may go on showing the typed dot: with three it would read as grouping. */
export const keepsTypedDot = (digits: number) => digits <= 2;

/** What an input event edited: the text on screen when a key did it, nothing when a paste, a drop or autofill brought its own. */
export function editedFrom(event: Event, shown: string) {
  return /^(insertText|insertCompositionText|delete)/.test((event as InputEvent).inputType ?? "") ? shown : "";
}
