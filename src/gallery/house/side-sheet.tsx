import { useState } from "react";
import { Badge } from "@/stacks/ui/badge";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { SideSheet } from "@/house/controls/side-sheet";

export default function SideSheetSample() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex h-120 items-center justify-center">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Edit customer
      </Button>
      <SideSheet
        open={open}
        onOpenChange={setOpen}
        title="Rowan Print"
        description="Customer since March 2024 · 18 invoices"
        meta={<Badge tone="success">Active</Badge>}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Discard
            </Button>
            <Button variant="primary" onClick={() => setOpen(false)}>
              Save changes
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Input label="Billing contact" defaultValue="Amara Nwosu" />
          <Input label="Billing email" type="email" defaultValue="billing@rowanprint.example" />
          <Input label="Payment terms" defaultValue="30" suffix="days" />
          <Input label="Tax ID" hint="Printed on every invoice." defaultValue="12-3456789" />
        </div>
      </SideSheet>
    </div>
  );
}
