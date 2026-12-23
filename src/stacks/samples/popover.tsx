import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { Popover } from "@/stacks/ui/popover";

export default function PopoverSample() {
  return (
    <div className="flex h-80 items-start justify-center">
      <Popover trigger={<Button variant="secondary">Invite people</Button>} title="Invite to Q3 roadmap" description="They get an email with a link to the board.">
        {({ close }) => (
          <div className="flex flex-col gap-3">
            <Input label="Work email" type="email" placeholder="name@company.com" />
            <Button variant="primary" className="w-full" onClick={close}>
              Send invite
            </Button>
          </div>
        )}
      </Popover>
    </div>
  );
}
