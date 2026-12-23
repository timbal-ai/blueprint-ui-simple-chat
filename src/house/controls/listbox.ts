import { useLayoutEffect, useRef, useState } from "react";

type Choice = { label: string; disabled?: boolean };

/** Disabled options keep their position, but are never keyboard targets. */
export function nextChoice(items: readonly Choice[], index: number, key: string, wrap = false) {
  const backwards = key === "ArrowUp" || key === "ArrowLeft" || key === "End";
  const step = backwards ? -1 : 1;
  let cursor = key === "End" || (index < 0 && backwards) ? items.length : key === "Home" ? -1 : index;
  for (let n = 0; n < items.length; n++) {
    cursor += step;
    if (wrap) cursor = (cursor + items.length) % items.length;
    if (!items[cursor]) break;
    if (!items[cursor].disabled) return cursor;
  }
  return items[index] && !items[index].disabled ? index : -1;
}

export function findChoice(items: readonly Choice[], current: number, prefix: string) {
  for (let n = 1; n <= items.length; n++) {
    const index = (current + n) % items.length;
    if (!items[index].disabled && items[index].label.toLocaleLowerCase().startsWith(prefix.toLocaleLowerCase())) return index;
  }
  return current;
}

export function useListbox(id: string, items: readonly Choice[], open: boolean) {
  const [index, setIndex] = useState(-1);
  const typing = useRef({ text: "", time: 0 });
  const active = open && index >= 0 && items[index] ? `${id}-${index}` : undefined;

  useLayoutEffect(() => {
    if (!open) typing.current.text = "";
    if (active) document.getElementById(active)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function move(key: string, wrap = false) {
    if (key.length === 1) {
      const now = performance.now();
      const previous = typing.current;
      const text = now - previous.time > 600 || previous.text === key ? key : previous.text + key;
      typing.current = { time: now, text };
      setIndex(findChoice(items, index, text));
    } else {
      typing.current.text = "";
      setIndex(nextChoice(items, index, key, wrap));
    }
  }
  return { active, index, setIndex, move };
}
