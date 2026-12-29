/**
 * MapLibre reads a hex, an `rgb()` or a name and refuses the whole layer for anything else, while a token
 * may be any CSS colour: the product's own is an `oklch(from …)`. The browser works the token out.
 */
export function mapPaint(container: HTMLElement) {
  const known = new Map<string, string>();
  const styles = getComputedStyle(container);
  return (name: string) => {
    let color = known.get(name);
    if (color === undefined) {
      container.style.color = `var(--${name})`;
      color = plain(styles.color);
      container.style.color = "";
      known.set(name, color);
    }
    return color;
  };
}

/** One pixel painted with it, read back. */
function plain(color: string) {
  if (/^rgba?\(/.test(color)) return color;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const pen = canvas.getContext("2d");
  if (!pen) return "transparent";
  pen.fillStyle = color;
  pen.fillRect(0, 0, 1, 1);
  return `#${Array.from(pen.getImageData(0, 0, 1, 1).data, (part) => part.toString(16).padStart(2, "0")).join("")}`;
}
