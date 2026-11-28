import { Route, Routes } from "react-router-dom";

import GalleryDemoPage from "@/gallery/gallery-demo-page";
import GalleryIndexPage from "@/gallery/gallery-index-page";
import NotFoundPage from "@/shell/not-found-page";

/** The catalogue running, under `/gallery`. Mounted only in a showcase build. */
export default function GalleryRoutes() {
  return (
    <Routes>
      <Route index element={<GalleryIndexPage />} />
      <Route path=":layer/:name" element={<GalleryDemoPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
