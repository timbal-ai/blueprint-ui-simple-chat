import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * The platform's table (timbal-platform `src/design/table.js`): one 12px frame
 * with a firm edge, a sunken 40px head band of sentence-case labels in the
 * secondary ink, and 48px rows parted by hairlines. Cells are inset 16px and
 * the row's hover and selected fills paint to the frame's edge. It scrolls
 * sideways inside its own frame, never the page.
 */

function Table({
  className,
  toolbar,
  footer,
  ...props
}: React.ComponentProps<"table"> & {
  /** A row inside the frame, above the head: filters, or the actions on a selection. */
  toolbar?: React.ReactNode
  /** A row inside the frame, under the last row: the count and the pager. */
  footer?: React.ReactNode
}) {
  return (
    <div data-slot="table-frame" className="overflow-hidden rounded-xl border border-table-border bg-card">
      {toolbar ? (
        <div data-slot="table-toolbar" className="border-b border-table-border px-3 py-2">
          {toolbar}
        </div>
      ) : null}
      <div data-slot="table-container" className="relative w-full overflow-x-auto overscroll-x-none">
        <table data-slot="table" className={cn("w-full text-sm", className)} {...props} />
      </div>
      {footer ? (
        <div data-slot="table-footer" className="border-t border-hairline px-4 py-2">
          {footer}
        </div>
      ) : null}
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("bg-surface-sunken [&_tr]:border-b [&_tr]:border-table-border", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn("[&_tr:last-child]:border-0", className)} {...props} />
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-hairline transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) data-[state=selected]:bg-fill-selected",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn("h-10 px-4 text-left align-middle font-medium whitespace-nowrap text-ink-secondary", className)}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td data-slot="table-cell" className={cn("h-12 px-4 py-2 align-middle whitespace-nowrap", className)} {...props} />
  )
}

export { Table, TableBody, TableCell, TableHead, TableHeader, TableRow }
