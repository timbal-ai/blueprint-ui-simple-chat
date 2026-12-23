import { toast } from "@/house/controls/toast";
import { Button } from "@/stacks/ui/button";

export default function NoticesSample() {
  return <div className="flex justify-center">
    <Button variant="secondary" onClick={() => {
      toast.success("Manifest ready", { id: "manifest", layout: "detailed", description: "8 stops · North depot" });
      toast("Driver assigned", { id: "driver", layout: "detailed", description: "Alba Roca · Unit 26" });
      toast.error("Missing delivery window", { id: "window", layout: "detailed", description: "Marina · Stop 8",
        action: { label: "Copy ID", onClick: () => {
          navigator.clipboard.writeText("RT-284/08").then(() => toast.success("Stop ID copied"), () => toast.error("Couldn’t copy ID"));
        } } });
    }}>Show dispatch notices</Button>
  </div>;
}
