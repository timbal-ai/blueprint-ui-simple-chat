/**
 * Runs in the page. A map that gives up shows its places as a list, which looks like a design and is not one:
 * nobody sees that the map is missing. A browser with no WebGL cannot draw any, so there it says nothing.
 */
export function blankMaps() {
  const probe = document.createElement("canvas");
  if (!(probe.getContext("webgl2") ?? probe.getContext("webgl"))) return [];
  return [...document.querySelectorAll('[data-slot="operations-map"], [data-slot="route-map"]')].flatMap((map) => {
    const name = map.getAttribute("aria-label");
    if (map.dataset.failed === "true") return [`the map «${name}» did not draw and shows its list instead: the reason is in the console (src/house/figures/route-map-gl.ts)`];
    return map.querySelector('.route-map-viewport[data-ready="false"]') ? [`the map «${name}» is still loading after 12s`] : [];
  });
}
