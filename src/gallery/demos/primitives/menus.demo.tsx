import { useState } from "react";

import type { Demo } from "@/gallery/demo";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { ChevronDown, Copy, Info, Pencil, Trash } from "@/ui/icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import { SegmentedControl } from "@/ui/segmented-control";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";

function Menu({ defaultOpen }: { defaultOpen?: boolean }) {
  const [sort, setSort] = useState("recent");
  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger asChild>
        <Button>
          Actions
          <ChevronDown className="text-icon-muted" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>
          <Pencil />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Copy />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="recent">Most recent</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="danger">
          <Trash />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Range() {
  const [range, setRange] = useState("7d");
  return (
    <SegmentedControl
      label="Range"
      value={range}
      onChange={setRange}
      options={[
        { value: "24h", label: "24h" },
        { value: "7d", label: "7d" },
        { value: "28d", label: "28d" },
        { value: "90d", label: "90d" },
      ]}
    />
  );
}

const demo: Demo = {
  title: "Menus and switches of view",
  summary: "Dropdown menu, popover, tooltip, segmented control and tabs",
  states: [
    {
      id: "closed",
      label: "Triggers",
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <Menu />
          <Popover>
            <PopoverTrigger asChild>
              <Button>How it is computed</Button>
            </PopoverTrigger>
            <PopoverContent>
              <p className="font-medium text-ink">Success rate</p>
              <p className="mt-1 text-ink-secondary">Runs that finished without an error, over all runs in the range.</p>
            </PopoverContent>
          </Popover>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" iconOnly aria-label="About this number">
                <Info />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Counted once per conversation</TooltipContent>
          </Tooltip>
          <Range />
        </div>
      ),
    },
    { id: "menu-open", label: "Menu, open", solo: true, height: 280, render: () => <Menu defaultOpen /> },
    {
      id: "tabs",
      label: "Tabs",
      render: () => (
        <Tabs defaultValue="details" className="max-w-xl">
          <TabsList>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="files">Files</TabsTrigger>
          </TabsList>
          <TabsContent value="details" className="pt-4 text-ink-secondary">
            Choosing a tab replaces the view below the strip.
          </TabsContent>
          <TabsContent value="activity" className="pt-4 text-ink-secondary">
            Nothing has happened yet.
          </TabsContent>
          <TabsContent value="files" className="pt-4 text-ink-secondary">
            No files attached.
          </TabsContent>
        </Tabs>
      ),
    },
  ],
};

export default demo;
