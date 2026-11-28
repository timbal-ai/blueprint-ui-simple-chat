import { cn } from "@/lib/utils"

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase()
}

/**
 * A person: initials on the primary button face (the platform's
 * `PersonaAvatar`). 24px in a rail row, 28px beside a name, 32px on its own.
 */
function Avatar({ name, size = "sm", className }: { name: string; size?: "xs" | "sm" | "md"; className?: string }) {
  return (
    <span
      data-slot="avatar"
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full leading-none font-medium text-(--btn-primary-fg) [background-image:var(--btn-primary-face)]",
        size === "xs" ? "size-6 text-[10px]" : size === "sm" ? "size-7 text-xs" : "size-8 text-sm",
        className
      )}
    >
      {initialsOf(name)}
    </span>
  )
}

export { Avatar }
