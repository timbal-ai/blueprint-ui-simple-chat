import type { Demo } from "@/gallery/demo";
import { Alert } from "@/ui/alert";
import { Avatar } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Inbox, Plus } from "@/ui/icons";
import { Kbd } from "@/ui/kbd";
import { Separator } from "@/ui/separator";
import { Skeleton } from "@/ui/skeleton";
import { EmptyState, ErrorState } from "@/ui/state";
import { Surface } from "@/ui/surface";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";

const ROWS = [
  { name: "Ada Lovelace", team: "Research", status: "Active", tone: "success" },
  { name: "Alan Turing", team: "Platform", status: "Invited", tone: "info" },
  { name: "Grace Hopper", team: "Operations", status: "Suspended", tone: "danger" },
] as const;

const demo: Demo = {
  title: "Display",
  summary: "Badge, alert, key, avatar, skeleton, the frame of a region, the table and the two states",
  states: [
    {
      id: "badges",
      label: "Badges: a tone marks a state",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Draft</Badge>
          <Badge tone="success" dot>
            Active
          </Badge>
          <Badge tone="warning" dot>
            Due soon
          </Badge>
          <Badge tone="danger" dot>
            Failed
          </Badge>
          <Badge tone="info" dot>
            Running
          </Badge>
          <Separator orientation="vertical" className="mx-2 h-5 self-center" />
          <Avatar name="Ada Lovelace" size="xs" />
          <Avatar name="Alan Turing" />
          <Avatar name="Grace Hopper" size="md" />
          <Separator orientation="vertical" className="mx-2 h-5 self-center" />
          <span className="flex items-center gap-1 text-ink-secondary">
            Fold the rail <Kbd>⌘</Kbd>
            <Kbd>B</Kbd>
          </span>
        </div>
      ),
    },
    {
      id: "alerts",
      label: "Alerts",
      render: () => (
        <div className="flex max-w-2xl flex-col gap-3">
          <Alert>Billing moves to the new plan on 1 December.</Alert>
          <Alert tone="warning" onDismiss={() => undefined}>
            Two integrations need to be reconnected.
          </Alert>
          <Alert tone="danger">The last sync failed. Nothing was imported.</Alert>
          <Alert tone="success">Your domain is verified.</Alert>
        </div>
      ),
    },
    {
      id: "surface",
      label: "Surface: the frame of a region",
      render: () => (
        <div className="grid gap-4 sm:grid-cols-2">
          <Surface title="Plan" description="Renews 1 January" actions={<Button size="sm">Change</Button>}>
            <p className="text-2xl text-ink">Team</p>
            <p className="text-ink-secondary">12 of 20 seats in use</p>
          </Surface>
          <Surface>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </Surface>
        </div>
      ),
    },
    {
      id: "table",
      label: "Table",
      render: () => (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Team</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map((row) => (
              <TableRow key={row.name}>
                <TableCell className="font-medium text-ink">{row.name}</TableCell>
                <TableCell className="text-ink-secondary">{row.team}</TableCell>
                <TableCell>
                  <Badge tone={row.tone} dot>
                    {row.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ),
    },
    {
      id: "states",
      label: "Empty and error",
      render: () => (
        <div className="grid gap-4 sm:grid-cols-2">
          <Surface flush>
            <EmptyState
              icon={<Inbox />}
              title="No requests yet"
              description="Requests from your team show up here."
              action={
                <Button size="sm">
                  <Plus />
                  New request
                </Button>
              }
            />
          </Surface>
          <Surface flush>
            <ErrorState message="Could not load the requests." onRetry={() => undefined} />
          </Surface>
        </div>
      ),
    },
  ],
};

export default demo;
