import { useState } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";

import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { Calendar, type CalendarProps } from "@/ui/calendar";
import { useFieldControl } from "@/ui/field-context";
import { CalendarDays } from "@/ui/icons";
import { fieldFace } from "@/ui/input";
import { PopoverContent } from "@/ui/popover";

const triggerSize = { sm: "h-7", md: "h-8", lg: "h-9" } as const;

interface DatePickerProps extends Pick<CalendarProps, "min" | "max" | "weekStart"> {
  value: Date | null;
  onChange: (date: Date) => void;
  /** Shown while no day is chosen. */
  placeholder?: string;
  size?: keyof typeof triggerSize;
  invalid?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}

/**
 * Pick one day: a field that shows the chosen date and opens a month to
 * choose from. It stands in for the browser's date input everywhere, and takes
 * its label and error from the `Field` around it.
 *
 * @avoid A range or a time of day: use two pickers, or a `Select` of slots.
 * @example
 * <Field label="Start date">
 *   <DatePicker value={start} onChange={setStart} min={new Date()} />
 * </Field>
 */
function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  size = "md",
  invalid,
  disabled,
  id,
  className,
  ...calendar
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const control = useFieldControl({ id, invalid });
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger
        {...control}
        type="button"
        disabled={disabled}
        data-slot="date-picker"
        className={cn(
          fieldFace,
          "flex w-full min-w-0 items-center gap-2 px-3 text-left text-sm outline-none focus-visible:shadow-(--shadow-field-focus) disabled:pointer-events-none disabled:opacity-70 aria-invalid:shadow-(--shadow-field-invalid) data-[state=open]:shadow-(--shadow-field-focus)",
          value ? "text-ink" : "text-ink-tertiary",
          triggerSize[size],
          className,
        )}
      >
        <CalendarDays className="size-3.5 shrink-0 text-ink-tertiary" />
        <span className="min-w-0 flex-1 truncate">{value ? formatDate(value) : placeholder}</span>
      </PopoverPrimitive.Trigger>
      <PopoverContent className="w-auto">
        <Calendar
          {...calendar}
          value={value}
          onChange={(day) => {
            onChange(day);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </PopoverPrimitive.Root>
  );
}

export { DatePicker };
export type { DatePickerProps };
