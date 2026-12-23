import { GlyphButton } from "@/house/controls/glyph-button";
import { ChevronLeft, ChevronRight, Mail, Phone, Truck } from "@/house/icons";
import { BlockHeader } from "@/house/layout/block-header";
import { StatusBadge } from "@/house/state/status-badge";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";

const noop = () => undefined;

export default function BlockHeaderSample() {
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-4">
      <div className="rounded-(--r-card) bg-card p-5 shadow-(--shadow-surface)">
        <BlockHeader mark={<Truck />} title="Delivery DL-482" state={<StatusBadge tone="neutral">Packed</StatusBadge>} line="Harbor Lane 18 · Thursday, 9 to 11"
          aside={<><GlyphButton label="Previous delivery" onClick={noop}><ChevronLeft /></GlyphButton><GlyphButton label="Next delivery" onClick={noop}><ChevronRight /></GlyphButton><Button variant="primary">Dispatch</Button></>} />
      </div>
      <div className="rounded-(--r-card) bg-card p-5 shadow-(--shadow-surface)">
        <BlockHeader bare mark={<Avatar name="Sol Neri" size="lg" />} title="Sol Neri" line="Director · Estuary Editions"
          aside={<><GlyphButton label="Email Sol" onClick={noop}><Mail /></GlyphButton><GlyphButton label="Call Sol" onClick={noop}><Phone /></GlyphButton></>} />
      </div>
    </div>
  );
}
