import { useEffect, useRef } from "react";

/**
 * The bar at the end of a table that runs on sideways: one read whole
 * (`sideways`), or a list whose end the docked copilot covers (`data-held`):
 * 4 px, as wide as the share on screen, held at the left while the columns
 * move under it. It can be dragged; the trackpad, the shift-wheel and the
 * arrow keys move the same frame. Gone when everything fits.
 */
export function SideThumb() {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const rail = track.current;
    const bar = thumb.current;
    const frame = rail?.parentElement;
    if (!rail || !bar || !frame) return;
    const draw = () => {
      const { clientWidth, scrollWidth, scrollLeft } = frame;
      rail.style.width = `${clientWidth}px`;
      rail.hidden = scrollWidth <= clientWidth + 1;
      bar.style.width = `${(clientWidth / scrollWidth) * 100}%`;
      bar.style.translate = `${(scrollLeft / scrollWidth) * clientWidth}px`;
    };
    draw();
    frame.addEventListener("scroll", draw, { passive: true });
    const observer = new ResizeObserver(draw);
    observer.observe(frame);
    const table = frame.querySelector("table");
    if (table) observer.observe(table);
    return () => {
      frame.removeEventListener("scroll", draw);
      observer.disconnect();
    };
  }, []);
  return (
    <div ref={track} aria-hidden className="table-side">
      <div
        ref={thumb}
        className="table-side-thumb"
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={(event) => {
          const frame = track.current?.parentElement;
          if (frame && event.currentTarget.hasPointerCapture(event.pointerId)) frame.scrollLeft += event.movementX * (frame.scrollWidth / frame.clientWidth);
        }}
      />
    </div>
  );
}
