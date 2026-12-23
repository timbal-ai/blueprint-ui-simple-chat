import { AccessDenied } from "@/house/access/access-denied";
import { toast } from "@/house/controls/toast";

export default function DeniedSample() {
  return <AccessDenied resource="Supplier contracts" reason="Only purchasing staff can open these records." owner="Jo Vale"
    onRequest={() => { toast.success("Jo Vale will review your request"); }} />;
}
