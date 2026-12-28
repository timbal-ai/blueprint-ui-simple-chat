import { useOptionalSession } from "@timbal-ai/timbal-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";

import { config } from "@/app/config";
import { PromptBox } from "@/chat/prompt-box";
import { useCopilotCapabilities } from "@/house/agent/copilot-capabilities";
import { useCopilot } from "@/house/agent/copilot-state";
import type { Transcribe } from "@/house/config";
import { greeting, num } from "@/house/format";
import { words } from "@/house/locale";
import { personName } from "@/lib/person-name";
import { cn } from "@/lib/utils";
import "@/styles/start-page.css";

/** Something that waits for this person: the place that settles it and how many there are. */
export interface StartWaiting {
  /** The act, as its place says it: "Quotes to answer". */
  label: string;
  /** None is not drawn; undefined is still being read. */
  count: number | undefined;
  to: string;
}

export type StartOpening = "ask" | "scene" | "split" | "stage" | "brief" | "day" | "turn";

export interface StartPageProps {
  /**
   * How it opens; the work decides, not the habit (`registry/starts.md` §1).
   * `ask`: the greeting and the question in the middle, the scene behind them in the corner. For a business with several areas.
   * `scene`: the scene as wide as the page under the greeting, cards after it. For work that has a place or a day of its own.
   * `split`: the greeting beside the scene, cards after it. For work read from one figure.
   * `stage`: the scene from edge to edge and top to bottom, the words and one list in a column beside it. For work done on a map, a plan or a board. In `PageFill bleed`.
   * `brief`: the day told in sentences, `StartBrief`. For who has one minute.
   * `day`: the day from its first hour to its last, `StartDay`. For a day lived in order.
   * `turn`: one matter at a time, `StartTurn`. For cases settled one by one.
   */
  opening: StartOpening;
  /** What today holds, in one sentence worked out from the data: "Three vans leave before ten and two jobs have nobody". */
  line: ReactNode;
  /** The picture of this work: a map, a plan, a calendar, a chart. Never a list, and never decoration. `brief`, `day` and `turn` are their own. */
  scene?: ReactNode;
  /** `split` only: the one thing to do first, under the words. A client to ring, a record to sign. */
  first?: ReactNode;
  /** The question box's own example ("Which vans are free tomorrow?"). It opens the copilot; without it there is no box. */
  ask?: string;
  waiting?: readonly StartWaiting[];
  /** Who it greets. By default, the first name of the session. */
  name?: string;
  /** The moment it greets at, where the product keeps a clock of its own. By default, now. */
  at?: Date;
  /** `ask`, `scene`, `split`: the cards, in `Row` and `Cell`. `stage`: what stands in the column. `brief`, `day`, `turn`: the piece of that name, and what follows it. */
  children?: ReactNode;
  className?: string;
}

/**
 * The first screen of a product: it greets the person, says in one sentence
 * what today holds, and shows the work before any list.
 *
 * The opening is the frame; what makes two products look different is which
 * one each takes, its scene and what comes after, so all three come from this
 * product's own work. The day's figures go in the header (`ScreenHeader
 * status` with a `MetricStrip size="compact"`), not here.
 *
 *   <PageBody width="full">
 *     <ScreenHeader status={<MetricStrip size="compact" … />} />
 *     <StartPage opening="ask" line="…" ask="…" scene={<DottedMap … />} waiting={…}>
 *       <Row>…</Row>
 *     </StartPage>
 *   </PageBody>
 */
export function StartPage({ opening, line, scene, first: act, ask, waiting = [], name, at, children, className }: StartPageProps) {
  const session = useOptionalSession();
  const first = name ?? firstName(personName(session?.user));
  const hello = first ? `${greeting(at)}, ${first}` : greeting(at);

  const told = opening === "brief";
  const said = (
    <div className={cn("flex max-w-150 min-w-0 flex-col gap-1", opening === "ask" && "items-center text-center", told && "gap-2")}>
      <p className={told ? "text-heading text-ink-secondary" : "text-2xl font-semibold text-balance text-ink-strong"}>{hello}</p>
      <p className={cn("text-balance", told ? "text-2xl font-semibold text-ink-strong" : "text-ink-secondary", opening === "ask" ? "text-2xl" : told ? null : "text-heading")}>{line}</p>
    </div>
  );
  const box = ask && config.copilot ? <AskBox example={ask} name={config.copilot.name} dictate={config.copilot.transcribe ?? undefined} /> : null;
  const pills = <Waiting items={waiting} centred={opening === "ask"} />;

  if (opening === "stage")
    return (
      <div data-slot="start-page" data-opening="stage" className={cn("start-stage", className)}>
        <section className="start-column">
          {said}
          {pills}
          {box}
          {children}
        </section>
        <div className="start-picture">{scene}</div>
      </div>
    );

  if (opening === "brief" || opening === "day" || opening === "turn")
    return (
      <div data-slot="start-page" data-opening={opening} className={cn("start-told", className)}>
        <section className="start-words">
          {said}
          {pills}
          {box}
        </section>
        {scene}
        {children}
      </div>
    );

  return (
    <div data-slot="start-page" className={cn("flex min-w-0 flex-col gap-4", className)}>
      {opening === "ask" ? (
        <section data-opening="ask" className="start-opening">
          {scene ? <div className="start-scene">{scene}</div> : null}
          <div className="start-words">
            {said}
            {box}
            {pills}
          </div>
        </section>
      ) : opening === "scene" ? (
        <section data-opening="scene" className="start-opening">
          <div className="flex min-w-0 flex-wrap items-end justify-between gap-x-8 gap-y-4">
            {said}
            {pills}
          </div>
          {box}
          {scene}
        </section>
      ) : (
        <section data-opening="split" className="start-opening">
          <div className="start-words">
            <div className="start-group">
              {said}
              {box}
              {pills}
            </div>
            {act}
          </div>
          <div className="start-picture">{scene}</div>
        </section>
      )}
      {children}
    </div>
  );
}

/**
 * The copilot's own box, large: what is asked opens the copilot, which is told the screen it came from.
 * While it is on screen the pill at the foot of the page steps aside, so there is one place to ask.
 */
function AskBox({ example, name, dictate }: { example: string; name: string; dictate?: Transcribe }) {
  const copilot = useCopilot();
  const capabilities = useCopilotCapabilities();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!box.current) return;
    const root = document.documentElement;
    const observer = new IntersectionObserver(([entry]) => root.toggleAttribute("data-asking", entry?.isIntersecting ?? false));
    observer.observe(box.current);
    return () => {
      observer.disconnect();
      root.removeAttribute("data-asking");
    };
  }, []);

  return (
    <div ref={box} className="w-full max-w-150">
      <PromptBox mark aria-label={words.agent.askLabel(name)} placeholder={example} attach={capabilities.files} onVoice={copilot.startVoice} dictate={dictate} onSubmit={(question, _tools, files) => copilot.ask(question, files)} />
    </div>
  );
}

function Waiting({ items, centred }: { items: readonly StartWaiting[]; centred: boolean }) {
  const shown = items.filter((item) => item.count === undefined || item.count > 0);
  if (!shown.length) return null;
  return (
    <nav aria-label={words.agent.waitingForYou} className={cn("flex flex-wrap gap-2", centred && "justify-center")}>
      {shown.map((item) => (
        <Link key={item.label} to={item.to} className="start-waiting">
          {item.label}
          <span className="start-count bg-fill">{item.count === undefined ? "" : num(item.count)}</span>
        </Link>
      ))}
    </nav>
  );
}

/** An email is not a name to greet with. */
const firstName = (person: string) => (person.includes("@") ? "" : (person.split(/\s+/)[0] ?? ""));
