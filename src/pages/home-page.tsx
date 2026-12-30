import { NAV } from "@/app/nav";

/** Nowhere else to go: a menu would list this page alone. */
const ALONE = NAV.flatMap(({ items }) => items).every(({ to }) => to === "/");

/**
 * A project nobody has asked for anything yet: a blank page with Timbal's
 * mark. The shell stays off the screen around it (`[data-slot="blank-page"]`
 * in `styles/theme.css`): no menu, header or assistant around nothing. They
 * come back by themselves with the first other place in `app/nav.ts`, or with
 * the product's start (`registry/starts.md`), which takes this file's place.
 *
 * @placeholder
 * @job Hold the place of the first job until it is decided in DESIGN.md.
 * @see Timbal's mark, alone.
 * @act None: the first job's screen replaces it.
 */
export default function HomePage() {
  return (
    <div data-slot={ALONE ? "blank-page" : undefined} className="grid flex-1 place-items-center">
      <svg role="img" aria-label="Timbal" viewBox="0 27.5 424 406" fill="currentColor" className="h-12 text-ink">
        <path d="M423.21 27.58 422.6 286.37 209.68 433.45 210.03 288.38 0 433.45 .61 174.66 213.53 27.58 213.18 172.65z" />
      </svg>
    </div>
  );
}
