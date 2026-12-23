import { AlertBanner } from "@/stacks/ui/alert-banner";

export default function AlertBannerSample() {
  return (
    <div className="w-full max-w-xl">
      <AlertBanner variant="warning" title="The card ending in 4242 expires on March 31" action={{ label: "Update card", onClick: () => {} }} dismissible>
        Update it before then to keep the Northwind Traders workspace on the Team plan.
      </AlertBanner>
    </div>
  );
}
