import { ShortcutGuide } from "@/house/overlay/shortcut-guide";

export default function KeysSample() {
  return <div className="flex justify-center">
    <ShortcutGuide groups={[
      { label: "Workspace", items: [
        { label: "Find a route", keys: ["mod+k"], keywords: ["search"] },
        { label: "Open shortcuts", keys: ["?"] },
      ] },
      { label: "Go to", items: [
        { label: "Today’s stops", keys: ["g", "t"] },
        { label: "Fleet directory", keys: ["g", "f"] },
      ] },
      { label: "Route editor", items: [
        { label: "Add a stop", keys: ["alt+n"] },
        { label: "Save draft", keys: ["mod+s"] },
        { label: "Undo move", keys: ["mod+z"] },
      ] },
    ]} />
  </div>;
}
