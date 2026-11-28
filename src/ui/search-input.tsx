import { useRef } from "react";

import { Button } from "@/ui/button";
import { Search, X } from "@/ui/icons";
import { Input, type InputProps } from "@/ui/input";

interface SearchInputProps
  extends Omit<InputProps, "leading" | "trailing" | "type" | "value" | "onChange" | "invalid" | "ref"> {
  value: string;
  onValueChange: (value: string) => void;
  /** Accessible name of the clear control, which shows only while there is text. */
  clearLabel?: string;
}

/**
 * A search field: `Input` with the search glyph and a clear control once
 * something is typed. Clearing returns focus to the field. 28px by default,
 * the height of the toolbar it usually sits in.
 */
function SearchInput({ value, onValueChange, clearLabel = "Clear search", size = "sm", ...props }: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <Input
      autoComplete="off"
      spellCheck={false}
      {...props}
      ref={inputRef}
      type="search"
      size={size}
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      leading={<Search />}
      trailing={
        value ? (
          <Button
            variant="ghost"
            size="xs"
            iconOnly
            className="-mr-1.5"
            aria-label={clearLabel}
            onClick={() => {
              onValueChange("");
              inputRef.current?.focus();
            }}
          >
            <X />
          </Button>
        ) : undefined
      }
    />
  );
}

export { SearchInput };
