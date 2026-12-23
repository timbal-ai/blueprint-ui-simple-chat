import { CtaBanner } from "@/stacks/ui/cta-banner";

export default function CtaBannerSample() {
  return (
    <CtaBanner
      eyebrow="Free for teams of up to five"
      title="Close the books in days, not weeks"
      description="Connect your bank in two minutes. No card needed to start."
      primary={{ label: "Start free trial", href: "#signup" }}
      secondary={{ label: "Talk to sales", href: "#contact" }}
    />
  );
}
