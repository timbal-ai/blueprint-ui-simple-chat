import type { Demo } from "@/gallery/demo";
import { Button } from "@/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/ui/dialog";
import { Field } from "@/ui/field";
import { Input } from "@/ui/input";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/ui/sheet";
import { toast } from "@/ui/toast-store";

function ConfirmDialog({ defaultOpen }: { defaultOpen?: boolean }) {
  return (
    <Dialog defaultOpen={defaultOpen}>
      <DialogTrigger asChild>
        <Button variant="danger">Delete project</Button>
      </DialogTrigger>
      <DialogContent
        size="sm"
        title="Delete this project?"
        description="Its 14 conversations and 3 files go with it. This cannot be undone."
        footer={
          <>
            <DialogClose asChild>
              <Button>Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="primary">Delete</Button>
            </DialogClose>
          </>
        }
      />
    </Dialog>
  );
}

function EditSheet({ defaultOpen }: { defaultOpen?: boolean }) {
  return (
    <Sheet defaultOpen={defaultOpen}>
      <SheetTrigger asChild>
        <Button>Edit contact</Button>
      </SheetTrigger>
      <SheetContent
        title="Edit contact"
        description="Changes are saved to the account"
        footer={
          <>
            <SheetClose asChild>
              <Button>Cancel</Button>
            </SheetClose>
            <SheetClose asChild>
              <Button variant="primary">Save</Button>
            </SheetClose>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="Name">
            <Input defaultValue="Grace Hopper" />
          </Field>
          <Field label="Email">
            <Input type="email" defaultValue="grace@navy.mil" />
          </Field>
          <Field label="Company">
            <Input defaultValue="US Navy" />
          </Field>
        </div>
      </SheetContent>
    </Sheet>
  );
}

const demo: Demo = {
  title: "Overlays",
  summary: "Dialog for a question, sheet for a record or a longer form, toast for the result of an action",
  states: [
    {
      id: "triggers",
      label: "Triggers",
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <ConfirmDialog />
          <EditSheet />
          <Button onClick={() => toast({ title: "Link copied" })}>Toast</Button>
          <Button
            onClick={() =>
              toast({ tone: "success", title: "Invoice sent", description: "To billing@acme.com", action: { label: "Undo", onClick: () => undefined } })
            }
          >
            Success toast
          </Button>
          <Button onClick={() => toast({ tone: "error", title: "Could not save", description: "The server did not answer" })}>
            Error toast
          </Button>
        </div>
      ),
    },
    { id: "dialog-open", label: "Dialog, open", solo: true, render: () => <ConfirmDialog defaultOpen /> },
    { id: "sheet-open", label: "Sheet, open", solo: true, render: () => <EditSheet defaultOpen /> },
  ],
};

export default demo;
