import { ReactionButton } from "@/house/menu/reaction-button";

export default function Sample() {
  return <div className="mx-auto max-w-sm space-y-3">
    <p className="text-body">The night shift cleared every outstanding return.</p>
    <div className="flex gap-2">
      <ReactionButton label="Celebrate" count={12} />
      <ReactionButton label="Like" count={4} kind="like" />
      <ReactionButton label="Favourite" kind="star" />
    </div>
  </div>;
}
