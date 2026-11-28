import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import type { Demo } from "@/gallery/demo";
import { demoLabel, findDemo } from "@/gallery/demo-registry";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Skeleton } from "@/ui/skeleton";

type Loaded = { key: string; demo: Demo } | { key: string; error: Error };

/**
 * One piece, every state, stacked. `?state=<id>` shows a single state on its
 * own, which is what the capture scripts shoot.
 */
export default function GalleryDemoPage() {
  const { layer, name } = useParams();
  const [params] = useSearchParams();
  const only = params.get("state");
  const entry = findDemo(layer, name);
  const key = `${layer}/${name}`;
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (!entry) return;
    let cancelled = false;
    entry
      .load()
      .then((module) => !cancelled && setLoaded({ key, demo: module.default }))
      .catch((reason: unknown) => {
        if (cancelled) return;
        const error = reason instanceof Error ? reason : new Error(String(reason));
        console.error(`[gallery] could not load ${key}`, error);
        setLoaded({ key, error });
      });
    return () => {
      cancelled = true;
    };
  }, [entry, key]);

  const title = name ? demoLabel(name) : "Gallery";
  if (!entry) return <Notice title={title} message="There is no demo at this address." />;

  const current = loaded?.key === key ? loaded : null;
  if (!current) {
    return (
      <Frame title={title}>
        <Skeleton data-pending className="h-64 w-full rounded-xl" />
      </Frame>
    );
  }
  if ("error" in current) return <Notice title={title} message={`This demo failed to load: ${current.error.message}`} />;

  const { demo } = current;
  const states = only ? demo.states.filter((state) => state.id === only) : demo.states;
  return (
    <Frame title={demo.title} description={demo.summary}>
      {states.map((state) => (
        <section key={state.id} data-demo-state={state.id} aria-label={state.label} className="flex flex-col gap-2">
          <p className="text-xs font-medium text-ink-tertiary">{state.label}</p>
          {state.solo && !only ? (
            <Link
              to={`?state=${state.id}`}
              className="w-fit rounded-md text-sm text-ink-secondary underline underline-offset-2 outline-none hover:text-ink focus-visible:shadow-(--shadow-focus)"
            >
              Open on its own
            </Link>
          ) : (
            <div className="flex min-w-0 flex-col" style={state.height ? { height: state.height } : undefined}>
              {state.render()}
            </div>
          )}
        </section>
      ))}
    </Frame>
  );
}

function Frame({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <PageBody className="gap-8">
      <ScreenHeader title={title} description={description} />
      {children}
    </PageBody>
  );
}

function Notice({ title, message }: { title: string; message: string }) {
  return (
    <Frame title={title}>
      <p role="alert" className="text-sm text-ink-secondary">
        {message}
      </p>
    </Frame>
  );
}
