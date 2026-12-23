import { useState } from "react";
import side from "@/house/figures/vehicle/van-side.webp";
import top from "@/house/figures/vehicle/van-top.webp";
import { PhotoViewer } from "@/house/overlay/photo-viewer";

const photos = [
  { label: "Unit 26 · Driver’s side", path: side },
  { label: "Unit 26 · Roof inspection", path: top },
];

export default function ViewerSample() {
  const [index, setIndex] = useState<number>();
  return <div className="mx-auto max-w-lg">
    <h2 className="mb-3 text-heading font-medium">Intake inspection · Unit 26</h2>
    <div className="grid grid-cols-2 gap-2">
      {photos.map((photo, i) => <button type="button" key={photo.path} onClick={() => setIndex(i)} className="rounded-xl bg-surface-sunken p-2">
        <img className="aspect-square w-full object-contain" src={photo.path} alt={photo.label} />
      </button>)}
    </div>
    {index !== undefined && <PhotoViewer photos={photos} initial={index} onClose={() => setIndex(undefined)} download />}
  </div>;
}
