import { Tabs } from "@/stacks/ui/tabs";

import "./record-views.css";

export interface RecordViewsProps<View extends string> {
  label: string;
  options: readonly { value: View; label: string; disabled?: boolean }[];
  value: NoInfer<View>;
  onValueChange: (value: NoInfer<View>) => void;
}

/**
 * Switch sections of one record, never screens. The record owns the choice
 * (`useUrlState`); docking the assistant must not change it. Tabs keeps
 * the selected item in view even in a narrow column.
 */
export function RecordViews<View extends string>({ label, options, value, onValueChange }: RecordViewsProps<View>) {
  if (options.length < 2) return null;
  return (
    <Tabs
      className="record-views min-w-0"
      label={label}
      variant="underline"
      size="sm"
      items={[...options]}
      value={value}
      onValueChange={(next) => {
        const choice = options.find((option) => option.value === next);
        if (choice && !choice.disabled) onValueChange(choice.value);
      }}
    />
  );
}
