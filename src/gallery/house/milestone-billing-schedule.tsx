import { toast } from "@/house/controls/toast";
import { MilestoneBillingSchedule } from "@/house/money/milestone-billing-schedule";
export default function MilestoneBillingScheduleSample() {
  return (
    <MilestoneBillingSchedule
      className="mx-auto w-full max-w-xl"
      label="Exhibition design"
      fee={1250001}
      milestones={[
        { id: "1", label: "Brief", basisPoints: 2500 },
        { id: "2", label: "Prototype", basisPoints: 5000 },
        { id: "3", label: "Handover", basisPoints: 2500 },
      ]}
      onSave={(rows) => {
        toast.success(String(rows.length) + " milestones scheduled");
      }}
    />
  );
}
