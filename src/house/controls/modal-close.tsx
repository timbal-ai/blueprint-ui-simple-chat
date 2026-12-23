import { X } from "@/house/icons";
import { words } from "@/house/locale";
import "@/styles/modal.css";

export function ModalClose({ dismiss, disabled }: { dismiss: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="modal-close" aria-label={words.controls.close} disabled={disabled} onClick={dismiss}>
      <X className="size-4 scale-90" strokeWidth={1.25} aria-hidden />
    </button>
  );
}
