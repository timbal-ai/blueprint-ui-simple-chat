import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Switch } from "@/stacks/ui/switch";

interface GroupProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function SettingsGroup({ title, description, children, className }: GroupProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn("w-full overflow-hidden rounded-2xl bg-card text-ink shadow-(--shadow-surface)", className)}>
      <header className="px-5 pt-5 pb-4">
        <h2 id={id} className="settings-heading text-heading leading-5.5 font-medium">{title}</h2>
        {description && <p className="mt-0.5 text-body text-ink-secondary">{description}</p>}
      </header>
      <div className="divide-y divide-(--border) border-t border-(--border)">{children}</div>
    </section>
  );
}

interface RowProps {
  variant: "switch";
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export function SettingsRow({ label, description, checked, disabled, onCheckedChange }: RowProps) {
  const id = useId();
  return (
    <div className={cn("settings-choice flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4", disabled && "opacity-50")}>
      <div className="min-w-0 flex-1 basis-55 wrap-anywhere">
        <label htmlFor={id} className="block w-fit text-sm leading-5 font-medium">{label}</label>
        <p id={`${id}-hint`} className="mt-0.5 text-body text-ink-secondary">{description}</p>
      </div>
      <Switch id={id} aria-label={label} aria-describedby={`${id}-hint`} className="ml-auto h-4 items-center opacity-100!"
        disabled={disabled} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}
