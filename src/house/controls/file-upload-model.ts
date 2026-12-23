import { useEffect, useRef, useState } from "react";

import { num } from "@/house/format";
import { words } from "@/house/locale";

const say = words.inputs;
const kilo = 1024;

export function uploadSize(bytes: number) {
  if (bytes < kilo) return `${num(bytes)} B`;
  if (bytes < kilo * kilo) return `${num(bytes / kilo)} KB`;
  const size = num(bytes / (kilo * kilo), 1);
  const point = num(1.1, 1)[1];
  return `${size.includes(point) ? size : size + point + "0"} MB`;
}

export function uploadError(file: File, accept?: string, maxSize?: number) {
  const rules = accept?.toLowerCase().split(",").map((type) => type.trim()).filter(Boolean);
  if (rules?.length && !rules.some((rule) => {
    if (rule === "*/*" || rule === "*") return true;
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith("/*")) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
    return file.type.toLowerCase() === rule;
  })) return say.notAllowed;
  if (maxSize !== undefined && file.size > maxSize) return say.tooLarge(uploadSize(maxSize));
}

export function uploadExtension(file: File) {
  const extension = /\.([a-z0-9]+)$/i.exec(file.name)?.[1].toUpperCase();
  return extension && /^(PDF|DOCX?|XLSX?|PPTX?|CSV|ZIP|JPE?G|PNG|GIF|WEBP|MP[34])$/.test(extension) ? extension : say.file;
}

export interface UploadOptions {
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  /** Per-file upper limit in bytes. */
  maxSize?: number;
  disabled?: boolean;
  onFilesAdded?: (files: File[]) => void;
  /** Only a real transport may report an upload. Progress is 0–100. */
  upload?: (file: File, progress: (percent: number) => void, signal: AbortSignal) => Promise<unknown>;
}

export interface UploadEntry {
  id: number;
  file: File;
  status: "rejected" | "ready" | "sending" | "uploaded" | "failed";
  error?: string;
  progress: number;
}

export function useFileUpload({ multiple = true, maxFiles, maxSize, accept, disabled, onFilesAdded, upload }: UploadOptions) {
  const sequence = useRef(0);
  const controllers = useRef(new Map<number, AbortController>());
  const [entries, setEntries] = useState<UploadEntry[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const active = controllers.current;
    return () => {
      for (const controller of active.values()) controller.abort();
      active.clear();
    };
  }, []);

  async function send({ file, id }: UploadEntry) {
    if (!upload || disabled || controllers.current.has(id)) return;
    const controller = new AbortController();
    controllers.current.set(id, controller);
    const active = () => controllers.current.get(id) === controller && !controller.signal.aborted;
    const update = (patch: Partial<UploadEntry>) => {
      if (active()) setEntries((rows) => rows.map((row) => row.id === id ? { ...row, ...patch } : row));
    };
    update({ status: "sending", progress: 0, error: undefined });
    try {
      await upload(file, (percent) => {
        if (Number.isFinite(percent)) update({ progress: Math.min(100, Math.max(0, Math.round(percent))) });
      }, controller.signal);
      if (!active()) return;
      update({ status: "uploaded", progress: 100 });
      setNotice(say.uploadedFile(file.name));
    } catch (error) {
      if (!active()) return;
      update({ status: "failed", error: error instanceof Error && error.message ? error.message : say.uploadFailed });
      setNotice(say.failed(file.name));
    } finally {
      if (active()) controllers.current.delete(id);
    }
  }

  function add(files: FileList | null) {
    if (!files?.length || disabled) return;
    const kept = multiple ? entries : [];
    const room = Math.max(0, (maxFiles ?? Infinity) - kept.length);
    const batch = Array.from(files).slice(0, multiple ? room : Math.min(room, 1));
    if (!batch.length) return setNotice(say.full);
    if (!multiple) {
      for (const controller of controllers.current.values()) controller.abort();
      controllers.current.clear();
    }
    const incoming = batch.map((file): UploadEntry => {
      const error = uploadError(file, accept, maxSize);
      return { id: ++sequence.current, file, progress: 0, error, status: error ? "rejected" : "ready" };
    });
    const accepted = incoming.filter((row) => !row.error);
    const messages = incoming.flatMap(({ file, error }) => error ? [say.rejected(file.name, error)] : []);
    if (accepted.length) messages.unshift(say.added(num(accepted.length)));
    if (multiple && files.length > room) messages.push(say.full);
    setNotice(messages.join(". "));
    setEntries([...kept, ...incoming]);
    if (accepted.length) onFilesAdded?.(accepted.map(({ file }) => file));
    if (upload) accepted.forEach((row) => void send(row));
  }

  function remove({ id, file }: UploadEntry) {
    if (disabled) return;
    controllers.current.get(id)?.abort();
    controllers.current.delete(id);
    setEntries((rows) => rows.filter((row) => row.id !== id));
    setNotice(say.removed(file.name));
  }
  return { entries, notice, add, remove, retry: send };
}
