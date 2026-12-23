import { BrandLogoProvider, BrandMark, type BrandLogoMap } from "@/stacks/ui/brand-mark";
import { Cloud } from "@/house/icons";

// Your own logos by brand name, given once. A brand without one shows a quiet letter tile.
const LOGOS: BrandLogoMap = {
  "Northwind Cloud": (size) => <Cloud size={size} />,
};

export default function BrandMarkSample() {
  return (
    <BrandLogoProvider logos={LOGOS}>
      <div className="flex items-center justify-center gap-3">
        <BrandMark name="Northwind Cloud" variant="tile" size={24} decorative={false} />
        <BrandMark name="Stripe" variant="tile" size={24} decorative={false} />
        <BrandMark name="Notion" variant="tile" size={24} decorative={false} />
        <BrandMark name="Linear" variant="tile" size={24} round decorative={false} />
      </div>
    </BrandLogoProvider>
  );
}
