import { useState } from "react";
import { ReviewSummary, type Review } from "@/house/record/review-summary";

const feedback: Review[] = [
  { id: "a", author: "Lena Moss", date: "2026-11-14", stars: 5, title: "My new market bag", body: "The handles sit comfortably on my shoulder, even with a full load of groceries.", verified: true, helpful: 14 },
  { id: "b", author: "Tom Salas", date: "2026-10-27", stars: 4, title: "Sturdy canvas", body: "Holds its shape on the train. I wish the inside pocket had a zip.", verified: true, helpful: 8 },
  { id: "c", author: "Ana Leal", date: "2026-10-19", stars: 5, title: "Room for my sketchbooks", body: "Fits two large pads and my pencil roll with space left for lunch.", verified: true, helpful: 5 },
  { id: "d", author: "Iván Mora", date: "2026-10-15", stars: 3, title: "Runs small", body: "Go up one size for a laptop.", helpful: 2 },
  { id: "e", author: "Robin Lake", date: "2026-10-02", stars: 5, title: "Solid stitching", body: "Daily use for six months and no loose threads.", helpful: 4 },
  { id: "f", author: "Rita Mar", date: "2026-09-02", stars: 4, title: "Good for travel", body: "Folds flat in a small suitcase.", helpful: 2 },
  { id: "g", author: "Ali Allen", date: "2026-08-10", stars: 5, title: "Perfect gift", body: "The blue is just as pictured.", helpful: 3 },
];

export default function ReviewSample({ pageSize = 3 }: { pageSize?: number }) {
  const [reviews, setReviews] = useState(feedback);
  return <ReviewSummary reviews={reviews} pageSize={pageSize} className="max-w-none" onHelpfulChange={(id, voted) =>
    setReviews(list => list.map(r => r.id === id ? { ...r, voted, helpful: r.helpful + Number(voted) - Number(!!r.voted) } : r))} />;
}
