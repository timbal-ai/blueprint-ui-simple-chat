import { PromptBox } from "@/chat/prompt-box";
import { useCopilot } from "@/house/agent/copilot-state";
import { MetricStrip } from "@/house/figures/metric-strip";
import { ago, greeting, moneyShort, num, pct, today } from "@/house/format";
import { Cell, Row } from "@/house/layout/grid";
import { HomeWelcome } from "@/house/layout/home-welcome";
import { PageState } from "@/house/layout/page-state";
import { Panel, PanelEmpty } from "@/house/layout/panel";
import { Truncated } from "@/house/layout/truncated";
import { ActivityTimeline } from "@/house/record/activity-timeline";
import { queueOrder } from "@/house/record/decision-queue-model";
import { StatusBadge } from "@/house/state/status-badge";
import { useApiQuery } from "@/lib/api/use-api-query";
import { RecordLink } from "@/lib/record-link";
import { useMediaQuery } from "@/lib/use-media-query";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Avatar } from "@/stacks/ui/avatar";
import { SPAIN_OUTLINE } from "@/gallery/house/spain-outline";

import { APPROVALS, purchasePath, type Purchase } from "./approvals-data";
import { billedSoFar, billedTrend, vanMap, type HomeDay } from "./home-data";
import { say, type Order } from "./orders-data";

const PANEL = { bands: [{ height: 280 }] };

/**
 * The shelf's home: the day at a maintenance company for whoever runs it. The
 * counts are read from the same lists their links open, so they always agree.
 *
 * @job See what needs me today and open it.
 * @see The greeting with what was closed since yesterday, and what waits with its count.
 * @act Open what waits, or ask the assistant.
 * @why Four figures in the header say whether the day needs a change of plan: engineers free against late jobs.
 */
export default function HomeScreen() {
  const copilot = useCopilot();
  const wide = useMediaQuery("(min-width: 64rem)");
  const home = useApiQuery<HomeDay>("/api/gallery/home");
  const purchases = useApiQuery<Purchase[]>("/api/gallery/purchases");
  const orders = useApiQuery<Order[]>("/api/gallery/orders");
  const day = home.data;
  const queue = purchases.data && queueOrder(purchases.data).waiting;

  const figures = day ? (
    <MetricStrip
      label={say("El día en cifras", "The day in figures")}
      size={wide ? "compact" : "md"}
      className={wide ? undefined : "-mx-4"}
      metrics={[
        { label: say("Técnicos libres", "Engineers free"), value: num(day.engineers.free), hint: say(`De ${num(day.engineers.total)} hoy`, `Of ${num(day.engineers.total)} today`), href: "/gallery/screens/visits" },
        { label: say("Facturado", "Billed"), value: moneyShort(billedSoFar(day)), trend: billedTrend(day) },
        { label: say("Trabajos abiertos", "Open jobs"), value: num(day.openJobs.count), hint: say(`${num(day.openJobs.late)} con retraso`, `${num(day.openJobs.late)} late`), href: "/gallery/screens/jobs" },
        { label: say("A su hora", "On time"), value: pct(day.onTime), hint: say("Visitas de los últimos 30 días", "Visits in the last 30 days"), href: "/gallery/screens/visit-hours" },
      ]}
    />
  ) : null;

  return (
    <PageBody>
      <ScreenHeader status={wide ? figures : undefined} />
      <HomeWelcome
        greeting={`${greeting()}, Alex`}
        line={day ? say(`${num(day.closed)} visitas cerradas desde ayer por la tarde.`, `${num(day.closed)} visits closed since yesterday evening.`) : home.error ? null : undefined}
        ask={
          <PromptBox
            mark
            attach={false}
            aria-label={say("Pregunta por tu trabajo", "Ask about your work")}
            placeholder={say("Pregunta: «¿quién está libre mañana?»", "Ask: “who is free tomorrow?”")}
            onSubmit={(text) => copilot.ask(text)}
          />
        }
        waiting={[
          { label: say("Decidir compras", "Decide purchases"), count: queue?.length, to: APPROVALS },
          { label: say("Preparar pedidos", "Pack orders"), count: orders.data?.filter((order) => order.preparation === "unprepared").length, to: "/gallery/screens/orders?view=unprepared" },
        ]}
        live={{ label: say("Furgonetas de visita", "Vans on a visit"), count: day?.vans.length, to: "/gallery/screens/visits" }}
        map={{ outline: SPAIN_OUTLINE, ...(day ? vanMap(day.vans) : {}) }}
      />
      {wide ? null : figures}
      <Row className="mx-auto w-full max-w-(--sheet-column)">
        <Cell span={7}>
          <Panel title={say("Espera tu decisión", "Waits for your decision")} href={APPROVALS}>
            <PageState query={purchases} skeleton={PANEL}>
              {() => (queue?.length ? <Waiting items={queue.slice(0, 5)} /> : <PanelEmpty>{say("Nada pendiente.", "Nothing waits.")}</PanelEmpty>)}
            </PageState>
          </Panel>
        </Cell>
        <Cell span={5}>
          <Panel title={say("Lo último", "Latest")}>
            <PageState query={home} skeleton={PANEL}>
              {(data) => <ActivityTimeline label={say("Lo último", "Latest")} events={data.events} visible={4} className="px-4 pb-4" />}
            </PageState>
          </Panel>
        </Cell>
      </Row>
    </PageBody>
  );
}

function Waiting({ items }: { items: Purchase[] }) {
  return (
    <ul className="divide-y divide-hairline border-t border-hairline">
      {items.map((item) => (
        <li key={item.id}>
          <RecordLink
            to={purchasePath(item)}
            className="flex min-w-0 items-start gap-3 px-4 py-3 outline-none hover:bg-fill-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand focus-visible:outline-solid"
          >
            <Avatar name={item.who} size="sm" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex min-w-0 items-baseline justify-between gap-3">
                <Truncated text={item.title} className="text-body text-ink" />
                <span className="shrink-0 text-xs text-ink-tertiary tabular-nums">{ago(item.since)}</span>
              </span>
              <span className="flex min-w-0 items-start justify-between gap-3 text-xs text-ink-secondary">
                <Truncated text={[item.who, item.detail].filter(Boolean).join(" · ")} />
                {item.due && item.due < today() ? <StatusBadge tone="danger" className="shrink-0">{say("Vencida", "Overdue")}</StatusBadge> : null}
              </span>
            </span>
          </RecordLink>
        </li>
      ))}
    </ul>
  );
}
