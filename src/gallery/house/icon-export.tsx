import { IconExport } from "@/house/files/icon-export";

export default function IconSample() {
  return (
    <IconExport
      label="Estuary · App icon"
      name="estuary"
      initial={[16]}
      draw={(ctx, size) => {
        const tokens = getComputedStyle(ctx.canvas);
        ctx.scale(size / 16, size / 16);
        ctx.fillStyle = tokens.getPropertyValue("--brand");
        ctx.beginPath();
        ctx.roundRect(0, 0, 16, 16, 4);
        ctx.fill();
        ctx.strokeStyle = tokens.getPropertyValue("--on-primary");
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(3, 10);
        ctx.lineTo(6, 7);
        ctx.lineTo(9, 10);
        ctx.lineTo(13, 6);
        ctx.stroke();
      }}
    />
  );
}
