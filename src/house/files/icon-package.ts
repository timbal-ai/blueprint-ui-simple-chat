export const sizes = [16, 32, 64] as const;
export type IconSize = (typeof sizes)[number];

export function manifest(name: string, selected: readonly IconSize[]) {
  const prefix = name.replace(/[^a-z0-9_-]+/gi, "-") || "icon";
  return sizes
    .filter((size) => selected.includes(size))
    .map((size) => ({
      name: `${prefix}-${size}.png`,
      width: size,
      height: size,
    }));
}

/** A small STORE archive. PNGs are already compressed. Fixed DOS date: 1980-01-01. */
export async function iconArchive(files: ReturnType<typeof manifest>, png: (size: IconSize) => Promise<Blob>) {
  const parts: BlobPart[] = [];
  const index: BlobPart[] = [];
  const encoder = new TextEncoder();
  let offset = 0;
  for (const file of [...files, { name: "manifest.json", width: null }]) {
    const name = encoder.encode(file.name);
    const bytes =
      file.width === null
        ? encoder.encode(JSON.stringify(files, null, 2))
        : new Uint8Array(await (await png(file.width)).arrayBuffer());
    let crc = -1;
    for (const byte of bytes) {
      crc ^= byte;
      for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(12, 33, true);
    local.setUint32(14, ~crc, true);
    local.setUint32(18, bytes.length, true);
    local.setUint32(22, bytes.length, true);
    local.setUint16(26, name.length, true);
    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    new Uint8Array(entry.buffer).set(new Uint8Array(local.buffer, 4), 6);
    entry.setUint32(42, offset, true);
    parts.push(local, name, bytes);
    index.push(entry, name);
    offset += 30 + name.length + bytes.length;
  }
  const directory = new Blob(index);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length + 1, true);
  end.setUint16(10, files.length + 1, true);
  end.setUint32(12, directory.size, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, directory, end], { type: "application/zip" });
}

export function downloadArchive(archive: Blob, filename = "icons.zip") {
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(archive);
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
}
