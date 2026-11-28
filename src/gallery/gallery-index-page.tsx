import { Link } from "react-router-dom";

import { DEMOS, demoLabel, LAYER_LABEL, LAYERS } from "@/gallery/demo-registry";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";

/** The catalogue, running: every primitive, block, archetype and template in each of its states. */
export default function GalleryIndexPage() {
  return (
    <PageBody className="gap-8">
      <ScreenHeader title="Gallery" description={`${DEMOS.length} pieces, each in every state it has`} />
        {LAYERS.map((layer) => {
          const entries = DEMOS.filter((entry) => entry.layer === layer);
          if (entries.length === 0) return null;
          return (
            <section key={layer} aria-labelledby={`gallery-${layer}`} className="flex flex-col gap-2">
              <h2 id={`gallery-${layer}`} className="text-xs font-medium text-ink-tertiary">
                {LAYER_LABEL[layer]}
              </h2>
              <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-4">
                {entries.map((entry) => (
                  <li key={entry.name} className="border-b border-hairline">
                    <Link
                      to={`/gallery/${entry.layer}/${entry.name}`}
                      className="flex h-10 items-center rounded-md text-sm text-ink outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:text-ink-secondary focus-visible:shadow-(--shadow-focus)"
                    >
                      {demoLabel(entry.name)}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
      })}
    </PageBody>
  );
}
