import { AccessDenied } from "@/house/access/access-denied";
import { toast } from "@/house/controls/toast";

export default function DeniedSample() {
  return (
    <AccessDenied
      resource="Supplier contracts · Spring collection"
      reason="These contracts are private to Sourcing. Choose a reviewer to request access for bo@inkstone.example."
      owner="Jo Vale"
      reviewers={[
        { name: "Jo Vale", detail: "Owner · Replies within an hour" },
        { name: "Max Luna", detail: "Purchasing lead · Online" },
      ]}
      permissions={["Leave feedback", "Read only", "Edit contracts"]}
      shared={["Jo Vale", "Max Luna", "Rae Chen", "Dee Ryan", "Fran Knox"]}
      facts={[
        { label: "Folder", value: "Inkstone / Sourcing / Terms" },
        { label: "Revised", value: "Monday by Jo Vale" },
        { label: "Your account", value: "Bo Finn · Operations" },
      ]}
      onRequest={(_, who) => {
        toast.success(`${who} will review your request`);
      }}
    />
  );
}
