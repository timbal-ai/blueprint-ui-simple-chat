/**
 * The icon surface. Every glyph in the app is imported from here.
 *
 * The set is timbal-platform's: Nucleo UI Essential Outline 18
 * (`nucleo-ui-essential-outline-18`, the version the platform pins), a 1.5
 * stroke on an 18 grid, plus the glyphs the platform draws itself where the
 * pack has none. Those are copied path for path from
 * `packages/chat/src/ui/icons.tsx`, `packages/chat/src/ui/panel-toggle-button.tsx`,
 * `src/design/icons.js` and `src/components/TimbalMarkIcon.js`. `Upload` is the
 * one drawn here, as the mirror of the platform's `Download`.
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
  IconAtSignOutline18 as AtSign,
  IconAwardOutline18 as Award,
  IconBellOutline18 as Bell,
  IconBoltOutline18 as Bolt,
  IconBookmarkOutline18 as Bookmark,
  IconBookOpenOutline18 as BookOpen,
  IconBoxOutline18 as Box,
  IconSuitcase3Outline18 as Briefcase,
  IconBugOutline18 as Bug,
  IconOfficeOutline18 as Building,
  IconCalendarOutline18 as Calendar,
  IconCalendarDaysOutline18 as CalendarDays,
  IconCameraOutline18 as Camera,
  IconCartShoppingOutline18 as Cart,
  IconCheckOutline18 as Check,
  IconChevronDownOutline18 as ChevronDown,
  IconChevronLeftOutline18 as ChevronLeft,
  IconChevronRightOutline18 as ChevronRight,
  IconChevronExpandYOutline18 as ChevronsUpDown,
  IconChevronUpOutline18 as ChevronUp,
  IconClipboardCheckOutline18 as ClipboardCheck,
  IconTimer2Outline18 as Clock,
  IconCloudOutline18 as Cloud,
  IconComputerOutline18 as Computer,
  IconClipboardOutline18 as Copy,
  IconCreditCardOutline18 as CreditCard,
  /** Open an image, a map or a video larger. */
  IconWindowExpandBottomRightOutline18 as Expand,
  IconEyeOpenOutline18 as Eye,
  IconEyeClosedOutline18 as EyeOff,
  IconIndustryOutline18 as Factory,
  IconFileOutline18 as File,
  IconFileContentOutline18 as FileText,
  IconFiltersOutline18 as Filters,
  IconFingerprintOutline18 as Fingerprint,
  IconFlag7Outline18 as Flag,
  IconFlameOutline18 as Flame,
  IconFolderOutline18 as Folder,
  IconFolderOpenOutline18 as FolderOpen,
  /** The funnel: filter menus. */
  IconFilterOutline18 as Funnel,
  IconGauge3Outline18 as Gauge,
  IconGiftOutline18 as Gift,
  IconEarthOutline18 as Globe,
  IconGraduationCapOutline18 as GraduationCap,
  IconHandshakeOutline18 as Handshake,
  IconHeadsetOutline18 as Headset,
  IconHeartOutline18 as Heart,
  IconArrowDottedRotateAnticlockwiseOutline18 as History,
  IconHouse2Outline18 as Home,
  IconImageOutline18 as Image,
  IconInboxArrowDownOutline18 as Inbox,
  IconCircleInfoOutline18 as Info,
  IconKeyboardOutline18 as Keyboard,
  IconLanguageOutline18 as Languages,
  IconLaptopOutline18 as Laptop,
  IconLayers3Outline18 as Layers,
  IconLeafOutline18 as Leaf,
  IconLifeRingOutline18 as LifeRing,
  IconLightbulb3Outline18 as Lightbulb,
  IconLinkOutline18 as Link,
  IconUnorderedListOutline18 as List,
  IconLoaderOutline18 as Loader,
  IconCrosshairsOutline18 as Locate,
  IconLockOutline18 as Lock,
  IconLockOpen2Outline18 as LockOpen,
  IconArrowDoorOut3Outline18 as LogOut,
  IconEnvelopeOutline18 as Mail,
  IconMapOutline18 as Map,
  IconLocation2Outline18 as MapPin,
  IconBullhornOutline18 as Megaphone,
  IconMsgsOutline18 as MessageSquare,
  IconMicrophoneOutline18 as Mic,
  IconMicrophoneSlashOutline18 as MicOff,
  IconMinusOutline18 as Minus,
  /** New chat: the platform's first rail row. */
  IconCircleCompose2Outline18 as NewChat,
  IconNodesOutline18 as Nodes,
  IconOrderedListOutline18 as OrderedList,
  IconPaperclipOutline18 as Paperclip,
  IconPen3Outline18 as Pencil,
  IconPhoneOutline18 as Phone,
  IconPinTackOutline18 as Pin,
  IconPlug2Outline18 as Plug,
  IconPlusOutline18 as Plus,
  IconPrintOutline18 as Printer,
  /** What a reply cost. */
  IconMoneyBillCoinOutline18 as Receipt,
  IconRefresh2Outline18 as Refresh,
  IconRocketOutline18 as Rocket,
  IconRoadmapOutline18 as Route,
  IconScaleOutline18 as Scale,
  IconMagnifierOutline18 as Search,
  /** Send a drafted email. A chat message sends with `ArrowUp`. */
  IconPaperPlane2Outline18 as Send,
  IconGear2Outline18 as Settings,
  IconShieldCheckOutline18 as ShieldCheck,
  IconShopOutline18 as Shop,
  IconSignal2Outline18 as Signal,
  IconSitemap4Outline18 as Sitemap,
  IconSlidersOutline18 as Sliders,
  IconSparkle3Outline18 as Sparkle,
  IconStarOutline18 as Star,
  IconStopwatchOutline18 as Stopwatch,
  IconTagOutline18 as Tag,
  IconTagsOutline18 as Tags,
  IconTargetOutline18 as Target,
  IconTasks2Outline18 as Tasks,
  IconThumbsUpOutline18 as ThumbsUp,
  IconTicket4Outline18 as Ticket,
  IconTrashOutline18 as Trash,
  IconTriangleWarningOutline18 as TriangleAlert,
  IconUserOutline18 as User,
  IconUsersOutline18 as Users,
  IconUserSearchOutline18 as UserSearch,
  IconVideoOutline18 as Video,
  IconVolumeUpOutline18 as Volume,
  IconWallet2Outline18 as Wallet,
  IconWandSparkleOutline18 as Wand,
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

/** A local glyph drawn in strokes on the 18 grid. */
function Stroked({ paths, strokeWidth = STROKE, ...props }: IconProps & { paths: string[] }) {
  return (
    <Frame stroke="currentColor" strokeWidth={Number(strokeWidth)} strokeLinecap="round" strokeLinejoin="round" {...props}>
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </Frame>
  );
}

/** A local glyph drawn in dots, whose size follows the stroke. */
function Dotted({ dots, strokeWidth = STROKE, ...props }: IconProps & { dots: [number, number][] }) {
  return (
    <Frame {...props}>
      {dots.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={Number(strokeWidth) * 0.7} fill="currentColor" />
      ))}
    </Frame>
  );
}

/** More actions on a row or a card. */
export function MoreHorizontal(props: IconProps) {
  return <Dotted dots={[[4, 9], [9, 9], [14, 9]]} {...props} />;
}

/** The handle of something that can be dragged. */
export function GripVertical(props: IconProps) {
  return <Dotted dots={[[7, 4.5], [11, 4.5], [7, 9], [11, 9], [7, 13.5], [11, 13.5]]} {...props} />;
}

export function ArrowLeft(props: IconProps) {
  return <Stroked paths={["M14.75 9H3.25", "M7.75 4.5 3.25 9l4.5 4.5"]} {...props} />;
}

export function ArrowRight(props: IconProps) {
  return <Stroked paths={["M3.25 9h11.5", "M10.25 4.5 14.75 9l-4.5 4.5"]} {...props} />;
}

/** Leaves towards the top right: open the thing this row points at. */
export function ArrowUpRight(props: IconProps) {
  return <Stroked paths={["M5.25 12.75 12.75 5.25", "M6.5 5.25h6.25v6.25"]} {...props} />;
}

/** Opens in a new tab. */
export function ExternalLink(props: IconProps) {
  return (
    <Stroked
      paths={[
        "M14.25 10.25v3a1.5 1.5 0 0 1-1.5 1.5h-7.5a1.5 1.5 0 0 1-1.5-1.5v-7.5a1.5 1.5 0 0 1 1.5-1.5h3",
        "M11 3.25h3.75V7",
        "M14.75 3.25 8.5 9.5",
      ]}
      {...props}
    />
  );
}

/** A live voice call. */
export function AudioLines(props: IconProps) {
  return <Stroked paths={["M2.25 7.5v3", "M5.625 5v8", "M9 2.75v12.5", "M12.375 5v8", "M15.75 7.5v3"]} {...props} />;
}

/** A grid of cards, as opposed to a list. */
export function LayoutGrid(props: IconProps) {
  return (
    <Stroked paths={["M3.5 3.5h4.5v4.5H3.5Z", "M10 3.5h4.5v4.5H10Z", "M3.5 10h4.5v4.5H3.5Z", "M10 10h4.5v4.5H10Z"]} {...props} />
  );
}

export function ListChecks(props: IconProps) {
  return (
    <Stroked paths={["m2.25 5.25 1.5 1.5 3-3", "m2.25 12.75 1.5 1.5 3-3", "M9.75 4.5h6", "M9.75 9h6", "M9.75 13.5h6"]} {...props} />
  );
}

/** Play, filled: media controls. */
export function Play(props: Omit<IconProps, "strokeWidth">) {
  return (
    <Frame {...props}>
      <path d="M5.5 3.9v10.2c0 .8.9 1.3 1.6.9l8-5.1c.6-.4.6-1.4 0-1.8l-8-5.1c-.7-.4-1.6.1-1.6.9Z" fill="currentColor" />
    </Frame>
  );
}

/** Pause, filled: the counterpart of `Play`. */
export function Pause(props: Omit<IconProps, "strokeWidth">) {
  return (
    <Frame {...props}>
      <rect x="4.25" y="3.5" width="3.5" height="11" rx="1.2" fill="currentColor" />
      <rect x="10.25" y="3.5" width="3.5" height="11" rx="1.2" fill="currentColor" />
    </Frame>
  );
}

/** Upload: `Download` turned over, the arrow leaving the tray. */
export function Upload({ strokeWidth = STROKE, ...props }: IconProps) {
  return (
    <Frame
      grid={24}
      stroke="currentColor"
      strokeWidth={(Number(strokeWidth) * 24) / 18}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 14.5V4" />
      <path d="M8 7.7l4-4 4 4" />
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
