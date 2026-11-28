import { BoardScreen } from "@/archetypes/board";
import { ConversationScreen } from "@/archetypes/conversation";
import { ListDetailScreen } from "@/archetypes/list-detail";
import { MapListScreen } from "@/archetypes/map-list";
import { MonitorScreen } from "@/archetypes/monitor";
import { QueueScreen } from "@/archetypes/queue";
import { RecordScreen } from "@/archetypes/record";
import { ScheduleScreen } from "@/archetypes/schedule";
import type { Demo } from "@/gallery/demo";
import { SheetFrame, Slot } from "@/gallery/slot";

const HEIGHT = 460;

const demo: Demo = {
  title: "Screens",
  summary: "The eight skeletons a page starts from: where things go, with nothing in them.",
  states: [
    {
      id: "list-detail",
      label: "ListDetailScreen: browse records, open one in a sheet",
      height: HEIGHT,
      render: () => (
        <SheetFrame>
          <ListDetailScreen toolbar={<Slot name="toolbar" rows={1} />} list={<Slot name="list" rows={10} />} />
        </SheetFrame>
      ),
    },
    {
      id: "list-detail-split",
      label: "ListDetailScreen with a detail pane",
      height: HEIGHT,
      render: () => (
        <SheetFrame>
          <ListDetailScreen toolbar={<Slot name="toolbar" rows={1} />} list={<Slot name="list" rows={18} />} detail={<Slot name="detail" rows={12} />} />
        </SheetFrame>
      ),
    },
    {
      id: "board",
      label: "BoardScreen: move work through stages",
      height: HEIGHT,
      render: () => (
        <SheetFrame>
          <BoardScreen toolbar={<Slot name="toolbar" rows={1} />}>
            <Slot name="children (the board)" fill />
          </BoardScreen>
        </SheetFrame>
      ),
    },
    {
      id: "map-list",
      label: "MapListScreen: find something by where it is",
      height: HEIGHT,
      render: () => (
        <SheetFrame>
          <MapListScreen toolbar={<Slot name="toolbar" rows={1} />} list={<Slot name="list" fill />} map={<Slot name="map" fill />} />
        </SheetFrame>
      ),
    },
    {
      id: "schedule",
      label: "ScheduleScreen: see and change what happens when",
      height: HEIGHT,
      render: () => (
        <SheetFrame>
          <ScheduleScreen toolbar={<Slot name="toolbar" rows={1} />} aside={<Slot name="aside" rows={8} />}>
            <Slot name="children (the calendar)" fill />
          </ScheduleScreen>
        </SheetFrame>
      ),
    },
    {
      id: "monitor",
      label: "MonitorScreen: watch a system and react",
      height: 620,
      render: () => (
        <SheetFrame>
          <MonitorScreen
            controls={<Slot name="controls" rows={1} className="w-64" />}
            vitals={
              <>
                <Slot name="vitals" />
                <Slot name="vitals" />
                <Slot name="vitals" />
              </>
            }
            primary={<Slot name="primary" rows={7} />}
            breakdowns={
              <>
                <Slot name="breakdowns" rows={5} />
                <Slot name="breakdowns" rows={5} />
              </>
            }
            detail={<Slot name="detail" rows={6} />}
          />
        </SheetFrame>
      ),
    },
    {
      id: "conversation",
      label: "ConversationScreen: talk to an agent",
      height: HEIGHT,
      render: () => (
        <SheetFrame>
          <ConversationScreen aside={<Slot name="aside" rows={8} />}>
            <Slot name="children (the thread)" fill className="m-4" />
          </ConversationScreen>
        </SheetFrame>
      ),
    },
    {
      id: "record",
      label: "RecordScreen: work on one thing",
      height: HEIGHT,
      render: () => (
        <SheetFrame>
          <RecordScreen summary={<Slot name="summary" rows={1} className="w-72" />} aside={<Slot name="aside" rows={8} />}>
            <Slot name="children" rows={6} />
            <Slot name="children" rows={5} />
          </RecordScreen>
        </SheetFrame>
      ),
    },
    {
      id: "queue",
      label: "QueueScreen: work through what needs attention",
      height: HEIGHT,
      render: () => (
        <SheetFrame>
          <QueueScreen>
            <Slot name="children (the queue)" rows={12} />
          </QueueScreen>
        </SheetFrame>
      ),
    },
  ],
};

export default demo;
