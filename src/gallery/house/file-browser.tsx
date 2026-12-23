import { useEffect, useState } from "react";
import { FileBrowser, type DriveEntry, type Transfer } from "@/house/files/file-browser";
import { driveUsage } from "@/house/files/drive-model";

const people = ["Ana Ríos", "Pia Sol", "Teo Costa", "Ivo Bell", "Luz Prado", "Ben Tai", "Rui Dias"];
const kinds = ["Images", "Audio", "Documents", "Artwork", "Archives"];
const routes = ["ordered-proof", "recording-editor", "document-review", "icon-export", "pdf-page-assembly"];
const folders = ["Field notes", "Mixes", "Agreements", "Festival identity", "Previous seasons"];
const files = ["Estuary prints.jpg", "Opening interview.wav", "Site plan.pdf", "Poster proof.png", "Spring sessions.zip"];
const mb = 2 ** 20;
function file(i: number, suffix: string, size: number): DriveEntry {
  return {
    id: files[i] + suffix,
    name: files[i],
    owner: people[i],
    bytes: size * mb,
    kind: kinds[i],
    modified: `2026-05-${12 + i}`,
    href: `/gallery/house/${routes[i]}`,
  };
}
const entries: DriveEntry[] = [
  ...folders.map((name, i) => ({
    id: name,
    name,
    owner: people[i + 1],
    modified: `2026-05-${10 + i}`,
    children: [file(i, name, 190 + 78 * i), file((i + 1) % 5, name, 22), file((i + 2) % 5, name, 107)],
  })),
  ...files.map((_, i) => file(i, "", 51 + i * 12)),
];

export default function BrowserSample() {
  const [uploads, setUploads] = useState<Transfer[]>([
    { id: "capture", name: "Seawall.wav", sent: 320 * mb, bytes: 840 * mb, rate: 12 * mb, owner: people[0] },
    { id: "proof", name: "Print files.zip", sent: 88 * mb, bytes: 710 * mb, rate: 22 * mb, owner: people[0], paused: true },
  ]);
  const running = uploads.some((item) => !item.paused && item.sent < item.bytes);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () =>
        setUploads((queue) =>
          queue.map((item) => (item.paused ? item : { ...item, sent: Math.min(item.bytes, item.sent + (item.rate ?? 0) / 2) })),
        ),
      500,
    );
    return () => window.clearInterval(timer);
  }, [running]);
  function finished(folder?: string) {
    return uploads
      .filter((item) => item.folder === folder && item.sent === item.bytes)
      .map((item) => ({
        name: item.name,
        id: item.id,
        bytes: item.bytes,
        owner: people[0],
        href: "",
        kind: "Uploads",
        modified: "2026-05-20",
      }));
  }
  const tree = [
    ...entries.map((item) => ("children" in item ? { ...item, children: [...item.children, ...finished(item.id)] } : item)),
    ...finished(),
  ];
  return (
    <FileBrowser
      label="Studio drive"
      subtitle="Harbour festival"
      capacity={12 * 1024 * mb}
      maxSize={2048 * mb}
      used={driveUsage(tree, 0, "Other").total}
      entries={tree}
      people={people}
      uploads={uploads}
      onSample={({ folder }) =>
        setUploads((queue) => [
          ...queue,
          {
            id: crypto.randomUUID(),
            name: `Field session ${queue.length + 1}.wav`,
            folder,
            owner: people[0],
            bytes: Math.min(
              128 * mb,
              12 * 1024 * mb - driveUsage(entries, 0, "Other").total - queue.reduce((sum, item) => sum + item.bytes, 0),
            ),
            sent: 0,
            rate: 6 * mb,
          },
        ])
      }
      onUpload={({ files, folder }) =>
        setUploads((queue) => [
          ...queue,
          ...files.map((item) => ({
            id: crypto.randomUUID(),
            name: item.name,
            owner: people[0],
            folder,
            bytes: item.size,
            sent: 0,
            rate: 8 * mb,
          })),
        ])
      }
      onTransfer={({ files, action }) =>
        setUploads((queue) => {
          if (action === "restore") return [...queue, ...files.filter((file) => !queue.some((item) => item.id === file.id))];
          return queue.flatMap((item) =>
            !files.some((file) => file.id === item.id)
              ? [item]
              : action === "cancel"
                ? []
                : [{ ...item, paused: action === "pause" }],
          );
        })
      }
    />
  );
}
