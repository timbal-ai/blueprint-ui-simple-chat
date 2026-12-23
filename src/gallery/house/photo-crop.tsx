import { useEffect, useState } from "react";
import van from "@/house/figures/vehicle/van-side.webp";
import { PhotoCrop } from "@/house/overlay/photo-crop";
import { Button } from "@/stacks/ui/button";

export default function CropSample() {
  const [url, setUrl] = useState("");
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  if (url) return <div className="mx-auto grid max-w-xs justify-items-center gap-4">
    <img src={url} alt="Fleet directory thumbnail" className="max-h-64 rounded-xl" />
    <Button variant="secondary" onClick={() => setUrl("")}>Edit again</Button>
  </div>;
  return <PhotoCrop label="Fleet directory thumbnail" source={van} onApply={blob => setUrl(URL.createObjectURL(blob))} />;
}
