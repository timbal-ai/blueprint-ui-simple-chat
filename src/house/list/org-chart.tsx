import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { num, pct } from "@/house/format";
import { Crosshairs, Minus, Plus } from "@/house/icons";
import { Panel } from "@/house/layout/panel";
import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { RecordLink } from "@/lib/record-link";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { Input } from "@/stacks/ui/input";
import { branches, reportingLine, type OrgPerson } from "./reporting-line";
import "@/styles/org-chart.css";

export type { OrgPerson } from "./reporting-line";
export interface OrgChartProps {
  label: string;
  people: readonly OrgPerson[];
  initialCollapsed?: readonly string[];
  initialSearch?: string;
  embedded?: boolean;
  onPerson?: (id: string) => void;
  /** Open a person's page while keeping branch expansion separate. */
  personHref?: (id: string) => string;
}
export function OrgChart({ embedded, label, people, initialCollapsed = [], initialSearch = "", onPerson, personHref }: OrgChartProps) {
  const say = words.parts.datagrid.orgChart;
  const [query, setQuery] = useState(initialSearch);
  const [closed, setClosed] = useState(initialCollapsed);
  const [zoom, setZoom] = useState<number>();
  const [fit, setFit] = useState(1);
  const scaleValue = zoom ?? fit;
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const reduce = useReducedMotion();
  const line = reportingLine(people, query);
  const target = line.at(-1);
  const parents = branches(people);
  const folded = parents.every((id) => closed.includes(id));

  function center(smooth = false) {
    const box = viewport.current!;
    const item = box.querySelector<HTMLElement>("[data-found]");
    const rect = item?.getBoundingClientRect();
    const frame = box.getBoundingClientRect();
    box.scrollTo({
      left: rect
        ? box.scrollLeft + rect.left - frame.left + (rect.width - frame.width) / 2
        : (box.scrollWidth - box.clientWidth) / 2,
      top: rect ? box.scrollTop + rect.top - frame.top + (rect.height - frame.height) / 2 : 0,
      behavior: smooth ? "smooth" : "instant",
    });
  }
  useLayoutEffect(() => {
    const box = viewport.current!;
    const canvas = box.firstElementChild as HTMLElement;
    const observer = new ResizeObserver(() => {
      setFit(box.clientWidth < 560 ? 1 : Math.min(1, Math.max(embedded ? 0.42 : initialSearch ? 0.5 : 0.85, (box.clientWidth - 26) / canvas.offsetWidth)));
    });
    observer.observe(canvas);
    observer.observe(box);
    return () => observer.disconnect();
  }, [initialSearch, embedded]);
  useLayoutEffect(() => center(!!target && !reduce), [target, scaleValue, reduce]);
  function scale(step: number) {
    setZoom((z) => Math.round(Math.min(1.5, Math.max(embedded ? 0.4 : 0.5, (z ?? fit) + step)) * 10) / 10);
  }
  useEffect(() => {
    const box = viewport.current!;
    function wheel(e: WheelEvent) {
      if (!(e.metaKey || e.ctrlKey) || box.clientWidth < 560) return;
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.1 : -0.1;
      setZoom((z) => Math.round(Math.min(1.5, Math.max(embedded ? 0.4 : 0.5, (z ?? fit) + step)) * 10) / 10);
    }
    box.addEventListener("wheel", wheel, { passive: false });
    return () => box.removeEventListener("wheel", wheel);
  }, [fit, embedded]);
  function search(value: string) {
    setQuery(value);
    const path = reportingLine(people, value);
    setClosed((ids) => ids.filter((id) => !path.includes(id)));
  }
  function tree(nodes: readonly OrgPerson[], depth = 0) {
    return (
      <ul className={cn("org-branches", depth > 0 && depth < 5 && "pl-3")}>
        {nodes.map((person) => {
          const hidden = closed.includes(person.id);
          return (
            <li key={person.id}>
              <div
                data-found={target === person.id || undefined}
                className={cn(
                  "org-person flex items-center gap-2 rounded-xl border bg-card px-2 py-2 text-body",
                  line.includes(person.id) ? "border-brand" : "border-hairline",
                )}
              >
                <Avatar name={person.name} size="sm" className="shrink-0" />
                <div className="min-w-0 flex-1 wrap-anywhere">
                  {personHref ? <RecordLink to={personHref(person.id)} className="font-medium hover:underline">{person.name}</RecordLink>
                  : onPerson ? <button type="button" className="font-medium hover:underline" onClick={() => {
                    search(person.name);
                    onPerson(person.id);
                  }}>{person.name}</button> : <p className="font-medium">{person.name}</p>}
                  <p className="text-xs text-ink-secondary">{person.role}</p>
                </div>
                {!!person.reports?.length && (
                  <button
                    type="button"
                    aria-expanded={!hidden}
                    aria-label={person.name}
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-fill focus-visible:outline-brand"
                    onClick={() => {
                      if (line.includes(person.id)) setQuery("");
                      setClosed(hidden ? closed.filter((id) => id !== person.id) : [...closed, person.id]);
                    }}
                  >
                    {hidden ? `+${num(person.reports.length)}` : <Minus className="size-4" />}
                  </button>
                )}
              </div>
              {!hidden && !!person.reports?.length && tree(person.reports, depth + 1)}
            </li>
          );
        })}
      </ul>
    );
  }
  const frame = (<div className="org-frame">
        <div className="flex min-h-12 items-center justify-between px-3 pb-2">
          {(query.trim() && !target) || !people.length ? (
            <span role="status" className="text-body text-ink-secondary">
              {say.none}
            </span>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              disabled={!parents.length}
              onClick={() => {
                setQuery("");
                setClosed(folded ? [] : parents);
                requestAnimationFrame(() => center());
              }}
            >
              {folded ? say.expand : say.collapse}
            </Button>
          )}
          <div className="org-tools items-center text-xs tabular-nums">
            <IconButton aria-label={say.zoomOut} variant="ghost" disabled={scaleValue <= (embedded ? 0.42 : 0.5)} onClick={() => scale(-0.1)}>
              <Minus />
            </IconButton>
            {pct(scaleValue)}
            <IconButton aria-label={say.zoomIn} variant="ghost" disabled={scaleValue >= 1.5} onClick={() => scale(0.1)}>
              <Plus />
            </IconButton>
            <IconButton
              aria-label={say.reset}
              variant="ghost"
              onClick={() => {
                setZoom(undefined);
                search("");
                requestAnimationFrame(() => center());
              }}
            >
              <Crosshairs />
            </IconButton>
          </div>
        </div>
        <SideScroll
          y
          ref={viewport}
          tabIndex={0}
          role="region"
          aria-label={label}
          className="org-viewport max-h-144 p-3 focus-visible:-outline-offset-2 focus-visible:outline-brand"
          onPointerDown={(e) => {
            const box = e.currentTarget;
            if (e.pointerType === "touch" || e.button !== 0 || (e.target as Element).closest("button,a")) return;
            drag.current = { x: e.clientX + box.scrollLeft, y: e.clientY + box.scrollTop };
            box.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current) e.currentTarget.scrollTo(drag.current.x - e.clientX, drag.current.y - e.clientY);
          }}
          onLostPointerCapture={() => (drag.current = null)}
        >
          <div style={{ "--org-scale": scaleValue } as React.CSSProperties}>{tree(people)}</div>
        </SideScroll>
      </div>
    );
  if(embedded) return <div className="rounded-2xl bg-surface-sunken p-3">{frame}</div>;
  return (
    <Panel
      title={label}
      searchBar={
        <Input
          aria-label={say.search}
          placeholder={say.search}
          value={query}
          onValueChange={search}
          onKeyDown={(e) => {
            if (e.key === "Escape") search("");
            if (e.key === "Enter") center(!reduce);
          }}
        />
      }
    >
      {frame}
    </Panel>
  );
}
