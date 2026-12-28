import { useState } from "react";

import { config } from "@/app/config";
import { MetricStrip } from "@/house/figures/metric-strip";
import { num } from "@/house/format";
import { ChartBar, Columns, Layers, List } from "@/house/icons";
import { Toolbar } from "@/house/layout/toolbar";
import { SearchFilterBar } from "@/house/list/search-filter-bar";
import { shownRows } from "@/house/list/table-filter";
import { TablePanel } from "@/house/list/table-panel";
import { useTableAddress } from "@/house/list/use-table-address";
import { useMediaQuery } from "@/lib/use-media-query";
import { PageFill } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { KanbanBoard, type KanbanCard } from "@/house/list/kanban-board";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { toast } from "@/house/controls/toast";

const es = config.locale === "es";
const viewOptions = [
  { value: "board", label: es ? "Tablero" : "Board", icon: <Layers aria-hidden /> },
  { value: "list", label: es ? "Lista" : "List", icon: <List aria-hidden /> },
];
const stages = [{ id: "plan", title: es ? "En diseño" : "Design" }, { id: "build", title: es ? "En obra" : "Construction" }];
const fields = [{
  id: "stage", label: es ? "Fase" : "Stage",
  value: (card: KanbanCard) => card.column,
  options: stages.map(({ id, title }) => ({ value: id, label: title })),
}];
const projects: KanbanCard[] = [
  { id: "P-041", column: "build", title: "Estudio Índigo" },
  { id: "P-042", column: "plan", title: "Taller Delta" },
  { id: "P-043", column: "build", title: "Nave Delta" },
  { id: "P-044", column: "plan", title: "Patio Orbe" },
];

/**
 * @job Find a project and move it between stages.
 * @see The same search and view switch above both layouts.
 * @act Switch to the board without losing the filtered projects.
 */
export default function ProjectsScreen() {
  const [rows, setRows] = useState(projects);
  const address = useTableAddress({ filters: { stage: "stage" }, defaultView: "list" });
  const { query, filters } = address;
  const view = address.viewId === "board" ? "board" : "list";
  const [summary, setSummary] = useState(false);
  const [codes, setCodes] = useState(true);
  const narrow = useMediaQuery("(max-width: 639px)");
  const found = shownRows(rows, { search: { text: (row) => `${row.id} ${row.title}` }, fields, filters, query });
  const project = es ? "Proyecto" : "Project";
  const totals = es ? "Proyectos por fase" : "Projects by stage";

  return (
    <PageFill width="column">
      <ScreenHeader />
      <Toolbar end={
        <SegmentedControl size="sm" aria-label={es ? "Vista" : "View"} content={narrow ? "icon" : "icon-label"}
          options={viewOptions} value={view} onValueChange={address.onViewChange} />
      }>
        <SearchFilterBar
          fields={fields} filters={filters} onFiltersChange={address.onFiltersChange} query={query} onQueryChange={address.onQueryChange}
          actions={
            <>
              <button type="button" className="table-bar-button" aria-label={totals} aria-expanded={summary} onClick={() => setSummary(!summary)}><ChartBar aria-hidden /></button>
              <button type="button" className="table-bar-button" aria-label={es ? "Mostrar referencias" : "Show references"} aria-pressed={codes} onClick={() => setCodes(!codes)}><Columns aria-hidden /></button>
            </>
          }
        />
      </Toolbar>
      {summary && <MetricStrip label={totals} metrics={stages.map(({ id, title }) => ({ label: title, value: num(found.filter((p) => p.column === id).length) }))} />}
      <TablePanel
        id="gallery-projects"
        itemLabel={es ? "proyectos" : "projects"}
        itemOne={project.toLowerCase()}
        rows={found}
        getRowId={(row) => row.id}
        columns={[
          { id: "title", header: project, priority: 1, cell: (row) => codes ? `${row.id} · ${row.title}` : row.title },
          { id: "stage", header: fields[0].label, priority: 1, cell: (row) => stages.find((stage) => stage.id === row.column)?.title },
        ]}
        board={view === "board" ? (cards) => (
          <KanbanBoard
            aria-label={es ? "Proyectos" : "Projects"}
            columns={stages} cards={cards.map((card) => ({ ...card, code: codes ? card.id : undefined }))}
            onCardsChange={(changed) => {
              if (changed.every((card, i) => card.id === cards[i].id && card.column === cards[i].column)) return;
              // Keep filtered-out projects in place; only reorder the visible slots.
              const visible = new Set(cards.map((row) => row.id));
              let at = 0;
              setRows(rows.map((row) => visible.has(row.id) ? changed[at++] : row));
              toast(es ? "Proyecto movido" : "Project moved", {
                id: "gallery-project-move",
                action: { label: es ? "Deshacer" : "Undo", onClick: () => setRows(rows) },
              });
            }}
            columnWidth={144} canAdd={false} canSort={false} fill
          />
        ) : undefined}
      />
    </PageFill>
  );
}
