import { StateMark } from "@/house/state/state-mark";
import { StatusBadge } from "@/house/state/status-badge";

const SAID = [
  { tone: "neutral", progress: "none", word: "Draft" },
  { tone: "info", progress: "partial", word: "On hire" },
  { tone: "warning", progress: "none", word: "Waiting for its papers" },
  { tone: "danger", progress: "none", word: "Off the road" },
  { tone: "success", progress: "complete", word: "Available" },
] as const;

/** Compare a record's unfilled StateMark with its list badge. Only exceptions get a coloured fill. */
export default function StateMarkSample() {
  return (
    <dl className="grid grid-cols-2 gap-x-3 gap-y-3 text-body sm:gap-x-8">
      <dt className="text-xs text-ink-secondary">On a record</dt>
      <dt className="text-xs text-ink-secondary">In a list</dt>
      {SAID.map((state) => (
        <div key={state.word} className="contents">
          <dd>
            <StateMark tone={state.tone} progress={state.progress}>
              {state.word}
            </StateMark>
          </dd>
          <dd>
            <StatusBadge tone={state.tone} progress={state.progress}>
              {state.word}
            </StatusBadge>
          </dd>
        </div>
      ))}
    </dl>
  );
}
