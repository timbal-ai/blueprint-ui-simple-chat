import { useState } from "react";
import { ProfileHeader } from "@/house/record/profile-header";

export default function ProfileSample() {
  const [following, setFollowing] = useState(false);
  return <ProfileHeader name="Inés Vidal" handle="@ines.v" verified joined="2022-05-12" location="Valencia, ES"
    cover={<svg className="size-full text-ink-tertiary" viewBox="0 0 640 144" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {Array.from({ length: 50 }, (_, i) => <path key={i} d={`M-5 ${i * 4} C180 ${-60 + i * 8} 330 ${290 - i * 8} 650 ${i * 5 - 60}`}
        fill="none" stroke="currentColor" strokeOpacity=".32" />)}
    </svg>}
    bio="Industrial designer at Veta Studio. I build tools for small workshops and share the prototypes along the way."
    link={{ href: "https://veta.example", label: "veta.example" }} otherFollowers={1862} following={following}
    stats={[{ label: "Following", value: 211 }]} onFollowChange={setFollowing}
    onMessage={() => window.location.assign("mailto:ines@veta.example")}
    tabs={[
      { value: "posts", label: "Notes", count: 42, content: "Latest note · A better grip for the bench clamp" },
      { value: "projects", label: "Projects", count: 8, content: "Current project · Foldaway assembly table" },
      { value: "teams", label: "Teams", count: 2, content: "Veta Studio · Foundry Guild" },
    ]} />;
}
