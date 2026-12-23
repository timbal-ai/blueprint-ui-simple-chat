import { GlyphButton } from "@/house/controls/glyph-button";
import { toast } from "@/house/controls/toast";
import { ChevronLeft, ChevronRight, CopySheets, Mail, Phone } from "@/house/icons";

export default function GlyphButtonSample() {
  return (
    <div className="flex min-h-40 items-center justify-center gap-2">
      <GlyphButton label="Email Sol" onClick={() => toast("New email to Sol")}><Mail /></GlyphButton>
      <GlyphButton label="Call Sol" onClick={() => toast("Calling Sol")}><Phone /></GlyphButton>
      <GlyphButton label="Copy the address" onClick={() => toast.success("Address copied")}><CopySheets /></GlyphButton>
      <span className="mx-2 h-6 w-px bg-hairline" />
      <GlyphButton label="Previous contact" onClick={() => toast("Previous")}><ChevronLeft /></GlyphButton>
      <GlyphButton label="Next contact" onClick={() => toast("Next")}><ChevronRight /></GlyphButton>
    </div>
  );
}
