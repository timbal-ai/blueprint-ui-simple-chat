/**
 * The icon surface. Every glyph in v4 is imported from here.
 *
 * The set is timbal-platform's: Nucleo UI Essential Outline 18
 * (`nucleo-ui-essential-outline-18`, the version the platform pins), a 1.5
 * stroke on an 18 grid, plus the glyphs the platform draws itself where the
 * pack has none. Those are copied path for path from
 * `packages/chat/src/ui/icons.tsx`, `packages/chat/src/ui/panel-toggle-button.tsx`,
 * `src/design/icons.js` and `src/components/TimbalMarkIcon.js`.
 *
 * Size is a step, set with a class, and the stroke scales with it (the
 * platform's icon spec: rendered stroke = size / 12):
 *   size-3      12  chips and badges
 *   size-3.5    14  rows, menus and buttons with a label
 *   size-4      16  an icon button standing on its own
 *   size-[18px] 18  the composer's round buttons
 *
 * Nucleo icons are under Nucleo's own licence (nucleoapp.com/license), not an
 * open-source one. Import only what a screen uses.
 */
import type { ComponentType, ReactNode, SVGProps } from "react";

export {
  IconBoxArchiveOutline18 as Archive,
  IconBellOutline18 as Bell,
  IconOfficeOutline18 as Building,
  IconCalendarOutline18 as Calendar,
  IconCalendarDaysOutline18 as CalendarDays,
  IconCheckOutline18 as Check,
  IconChevronDownOutline18 as ChevronDown,
  IconChevronLeftOutline18 as ChevronLeft,
  IconChevronRightOutline18 as ChevronRight,
  IconChevronExpandYOutline18 as ChevronsUpDown,
  IconChevronUpOutline18 as ChevronUp,
  IconTimer2Outline18 as Clock,
  IconClipboardOutline18 as Copy,
  IconCreditCardOutline18 as CreditCard,
  /** Open an image, a map or a video larger. */
  IconWindowExpandBottomRightOutline18 as Expand,
  IconEyeOpenOutline18 as Eye,
  IconEyeClosedOutline18 as EyeOff,
  IconFileContentOutline18 as FileText,
  IconFiltersOutline18 as Filters,
  IconFolderOutline18 as Folder,
  /** The funnel: filter menus. */
  IconFilterOutline18 as Funnel,
  IconEarthOutline18 as Globe,
  IconArrowDottedRotateAnticlockwiseOutline18 as History,
  IconHouse2Outline18 as Home,
  IconImageOutline18 as Image,
  IconCircleInfoOutline18 as Info,
  IconLayers3Outline18 as Layers,
  IconLinkOutline18 as Link,
  IconUnorderedListOutline18 as List,
  IconLockOutline18 as Lock,
  IconArrowDoorOut3Outline18 as LogOut,
  IconEnvelopeOutline18 as Mail,
  IconMapOutline18 as Map,
  IconLocation2Outline18 as MapPin,
  IconMsgsOutline18 as MessageSquare,
  IconMicrophoneOutline18 as Mic,
  IconMicrophoneSlashOutline18 as MicOff,
  IconMinusOutline18 as Minus,
  /** New chat: the platform's first rail row. */
  IconCircleCompose2Outline18 as NewChat,
  IconPaperclipOutline18 as Paperclip,
  IconPen3Outline18 as Pencil,
  IconPhoneOutline18 as Phone,
  IconPinTackOutline18 as Pin,
  IconPlusOutline18 as Plus,
  /** What a reply cost. */
  IconMoneyBillCoinOutline18 as Receipt,
  IconRefresh2Outline18 as Refresh,
  IconMagnifierOutline18 as Search,
  /** Send a drafted email. A chat message sends with `ArrowUp`. */
  IconPaperPlane2Outline18 as Send,
  IconGear2Outline18 as Settings,
  IconSparkle3Outline18 as Sparkle,
  IconTagOutline18 as Tag,
  IconTasks2Outline18 as Tasks,
  IconTrashOutline18 as Trash,
  IconTriangleWarningOutline18 as TriangleAlert,
  IconUserOutline18 as User,
  IconUsersOutline18 as Users,
  IconVolumeUpOutline18 as Volume,
  IconXmarkOutline18 as X,
} from "nucleo-ui-essential-outline-18";

export type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
  title?: string;
  strokeWidth?: number | string;
};

export type IconComponent = ComponentType<IconProps>;

/** The stroke of every control icon, on the 18 grid. */
const STROKE = 1.5;

/** The frame of a local glyph: an 18 grid, like its Nucleo neighbours. */
function Frame({
  grid = 18,
  size = grid,
  width,
  height,
  title,
  children,
  ...props
}: Omit<IconProps, "strokeWidth"> & { grid?: number; strokeWidth?: number; children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width ?? size}
      height={height ?? size}
      viewBox={`0 0 ${grid} ${grid}`}
      fill="none"
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

/** Send. Drawn at a 2 stroke in the composer's round button. */
export function ArrowUp({ strokeWidth = STROKE, ...props }: IconProps) {
  const line = { stroke: "currentColor", strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <Frame {...props}>
      <line x1="9" y1="14.75" x2="9" y2="3.25" {...line} />
      <polyline points="4.5 7.75 9 3.25 13.5 7.75" {...line} />
    </Frame>
  );
}

/** Jump to the latest message. */
export function ArrowDown({ strokeWidth = STROKE, ...props }: IconProps) {
  const line = { stroke: "currentColor", strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <Frame {...props}>
      <line x1="9" y1="3.25" x2="9" y2="14.75" {...line} />
      <polyline points="4.5 10.25 9 14.75 13.5 10.25" {...line} />
    </Frame>
  );
}

/** Stop a run: a filled square. */
export function Square(props: Omit<IconProps, "strokeWidth">) {
  return (
    <Frame {...props}>
      <rect x="3" y="3" width="12" height="12" rx="1.5" fill="currentColor" />
    </Frame>
  );
}

export function Sun({ strokeWidth = STROKE, ...props }: IconProps) {
  return (
    <Frame {...props}>
      <circle cx="9" cy="9" r="3" stroke="currentColor" strokeWidth={strokeWidth} />
      <path
        d="M9 1.75v1.5M9 14.75v1.5M1.75 9h1.5M14.75 9h1.5M3.76 3.76l1.06 1.06M13.18 13.18l1.06 1.06M3.76 14.24l1.06-1.06M13.18 4.82l1.06-1.06"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Frame>
  );
}

export function Moon({ strokeWidth = STROKE, ...props }: IconProps) {
  return (
    <Frame {...props}>
      <path
        d="M15.25 10.35A6.25 6.25 0 0 1 7.65 2.75 6.5 6.5 0 1 0 15.25 10.35Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Frame>
  );
}

/** Vertical bars on a baseline: reports. */
export function ChartBar({ strokeWidth = STROKE, ...props }: IconProps) {
  return (
    <Frame {...props}>
      <path
        d="M2.75 15.25h12.5M4.75 15.25v-5.5M9 15.25V3.75M13.25 15.25v-8"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Frame>
  );
}

/**
 * Download: an arrow dropping into a tray. The platform's own drawing
 * (`src/design/icons.js`), on a 24 grid; the stroke is restated on that grid
 * so it reads at the weight of the 18-grid glyphs beside it.
 */
export function Download({ strokeWidth = STROKE, ...props }: IconProps) {
  return (
    <Frame
      grid={24}
      stroke="currentColor"
      strokeWidth={(Number(strokeWidth) * 24) / 18}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 4v10.5" />
      <path d="M8 10.8l4 4 4-4" />
      <path d="M4.5 16v1.5A2.5 2.5 0 0 0 7 20h10a2.5 2.5 0 0 0 2.5-2.5V16" />
    </Frame>
  );
}

/**
 * The sidebar glyph: a rounded square with a short bar inside the panel's
 * edge, on a 16 grid at a 1.25 stroke.
 */
export function PanelLeft(props: Omit<IconProps, "strokeWidth">) {
  return (
    <Frame grid={16} stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" {...props}>
      <rect x="0.75" y="0.75" width="14.5" height="14.5" rx="3.75" />
      <path d="M3.9 3.6v8.8" />
    </Frame>
  );
}

/** The Timbal mark (the platform's `TimbalMarkIcon`). Takes the text colour. */
export function TimbalMark({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 27.5 424 406" role="img" aria-label="Timbal" className={className}>
      <polygon
        fill="currentColor"
        points="423.21 27.58 422.6 286.37 209.68 433.45 210.03 288.38 0 433.45 .61 174.66 213.53 27.58 213.18 172.65 423.21 27.58"
      />
    </svg>
  );
}
