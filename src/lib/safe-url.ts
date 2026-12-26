/**
 * Addresses that came from data (a model's reply, a tool's output, the API)
 * and end up in an `href` or a `src`.
 */

/** Control characters and spaces, which browsers drop from a URL before reading its scheme. */
const noise = (value: string) =>
  Array.from(value)
    .filter((char) => char.charCodeAt(0) > 0x20 && char.charCodeAt(0) !== 0x7f)
    .join("");

/** Two slashes in either direction, in any mix: browsers read `\/host` and `/\host` as `//host`. */
const OTHER_HOST = /^[\\/]{2}/;

/**
 * The address for a link a person clicks, or `null` when it is not one to
 * follow: only `http:`, `https:`, `mailto:`, `tel:` with a number, and paths
 * and anchors on this origin. Anything else (`javascript:`, `data:`, `blob:`, another scheme, a
 * protocol-relative `//host`) is not a link.
 */
export function safeHref(href: string | undefined | null): string | null {
  if (!href) return null;
  const value = href.trim();
  if (!value) return null;
  const probe = noise(value);
  if (/^(https?:|mailto:)/i.test(probe)) return value;
  // A number to ring, and nothing else: `*21*…#` would divert the person's calls.
  if (/^tel:/i.test(probe)) return /^tel:\+?[\d().-]{3,24}(;ext=\d+)?$/i.test(probe) ? value : null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(probe) || OTHER_HOST.test(probe)) return null;
  return value;
}

/**
 * Whether an image may load by itself: one served by this origin, or written
 * inline (`data:image/…`, `blob:`). A remote image is a request to its host
 * the moment the reply is drawn, with whatever the address carries.
 */
export function isLocalImage(src: string | undefined | null): boolean {
  if (!src) return false;
  const probe = noise(src.trim());
  if (!probe) return false;
  if (/^data:image\//i.test(probe) || /^blob:/i.test(probe)) return true;
  if (/^[a-z][a-z0-9+.-]*:/i.test(probe)) {
    try {
      return new URL(probe).origin === window.location.origin;
    } catch {
      return false;
    }
  }
  return !OTHER_HOST.test(probe);
}
