/**
 * The icon surface. Every glyph in the app is imported from here.
 *
 * The set is the platform's: Nucleo UI Essential Outline 18
 * (`nucleo-ui-essential-outline-18`, the version the platform pins), a 1.5
 * stroke on an 18 grid, plus the glyphs the platform draws itself where the
 * pack has none, path for path, so a mark here is the platform's mark.
 * `Upload` is the one drawn here, as the mirror of the platform's `Download`.
 *
 * Size is a step, set with a class, and the stroke scales with it (the
 * platform's icon spec: rendered stroke = size / 12):
 *   size-3      12  chips and badges
 *   size-3.5    14  rows, menus and buttons with a label
 *   size-4      16  an icon button standing on its own
 *   size-[18px] 18  the composer's round buttons
 *
 * There is no sparkle and no magic wand here, and none is added: the
 * assistant is named by its label, and where a mark is needed it is the
 * speech glyph (`MessageSquare`). `design:check` refuses one on a screen.
 *
 * Nucleo icons are under Nucleo's own licence (nucleoapp.com/license), not an
 * open-source one. Import only what a screen uses.
 */
import type { ComponentType, ReactNode, SVGProps } from "react";
import { IconPhoneOutline18 } from "nucleo-ui-essential-outline-18";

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
  IconCrosshairsOutline18 as Crosshairs,
  IconFlag7Outline18 as Flag,
  IconFlameOutline18 as Flame,
  IconFolderOutline18 as Folder,
  IconForkliftOutline18 as Forklift,
  IconGasPumpOutline18 as GasPump,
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
  IconSatelliteOutline18 as Satellite,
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

export function SmilePlus({ strokeWidth = STROKE, ...props }: IconProps) {
  return <Frame {...props}>
    <path d="M9.4 2a7 7 0 1 0 6.6 6.6M6 10.75q3 3.75 6 0M14 1v5m-2.5-2.5h5"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="6.5" cy="7.5" r="0.9" fill="currentColor" />
    <circle cx="11.5" cy="7.5" r="0.9" fill="currentColor" />
  </Frame>;
}

/** The review step between a quarter-complete task and the checked disc. */
export function ThreeQuarterRing({ strokeWidth = 1.35, ...props }: IconProps) {
  return <Frame {...props}>
    <circle cx="9" cy="9" r="7.2" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M9 9V4.5A4.5 4.5 0 1 1 4.5 9Z" fill="currentColor" />
  </Frame>;
}

/** More actions on a row or a card. */
export function MoreHorizontal(props: IconProps) {
  return <Dotted dots={[[4, 9], [9, 9], [14, 9]]} {...props} />;
}

/** The handle of something that can be dragged. */
export function GripVertical(props: IconProps) {
  return <Dotted dots={[[7, 4.5], [11, 4.5], [7, 9], [11, 9], [7, 13.5], [11, 13.5]]} {...props} />;
}

/** End a call: the handset laid down. */
export function HangUp({ className = "", ...props }: IconProps) {
  return <IconPhoneOutline18 {...props} className={`rotate-135 ${className}`} />;
}

export function ArrowLeft(props: IconProps) {
  return <Stroked paths={["M14.75 9H3.25", "M7.75 4.5 3.25 9l4.5 4.5"]} {...props} />;
}

export function ArrowRight(props: IconProps) {
  return <Stroked paths={["M3.25 9h11.5", "M10.25 4.5 14.75 9l-4.5 4.5"]} {...props} />;
}

/** The period a line of figures counts: a sheet with its head, no rings. */
export function CalendarSheet(props: IconProps) {
  return <Stroked paths={["M5.5 3h7a2.75 2.75 0 0 1 2.75 2.75v6.5A2.75 2.75 0 0 1 12.5 15h-7a2.75 2.75 0 0 1-2.75-2.75v-6.5A2.75 2.75 0 0 1 5.5 3Z", "M2.75 7.25h12.5"]} {...props} />;
}

/** A tray with its slot: what comes in to be handled, such as orders. */
export function Tray(props: IconProps) {
  return <Stroked paths={["M5.3 3.25h7.4a1.75 1.75 0 0 1 1.7 1.3l1.1 4.6v3.6a2 2 0 0 1-2 2H4.5a2 2 0 0 1-2-2v-3.6l1.1-4.6a1.75 1.75 0 0 1 1.7-1.3Z", "M2.5 9.75h3.35l1.05 2h4.2l1.05-2h3.35"]} {...props} />;
}

/** Leaves towards the top right: open the thing this row points at. */
export function ArrowUpRight(props: IconProps) {
  return <Stroked paths={["M5.25 12.75 12.75 5.25", "M6.5 5.25h6.25v6.25"]} {...props} />;
}

/** Falls towards the bottom right: a change down, beside its figure. `ArrowUpRight` mirrored. */
export function ArrowDownRight(props: IconProps) {
  return <Stroked paths={["M5.25 5.25 12.75 12.75", "M12.75 6.5v6.25H6.5"]} {...props} />;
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

/** A table's columns: the button that shows, hides and orders them. A rounded square cut in three, as the reference draws it. */
export function Columns(props: IconProps) {
  return <Stroked paths={["M5.25 2.25h7.5a3 3 0 0 1 3 3v7.5a3 3 0 0 1-3 3h-7.5a3 3 0 0 1-3-3v-7.5a3 3 0 0 1 3-3Z", "M6.75 2.25v13.5", "M11.25 2.25v13.5"]} {...props} />;
}

export function ListChecks(props: IconProps) {
  return (
    <Stroked paths={["m2.25 5.25 1.5 1.5 3-3", "m2.25 12.75 1.5 1.5 3-3", "M9.75 4.5h6", "M9.75 9h6", "M9.75 13.5h6"]} {...props} />
  );
}

/*!
 * CopySheets, FieldSearch, FieldChevron, FieldArrows, Database, SpeechSquare and
 * FileLines adapt Feather's copy, search, chevron-down, chevrons-up, database,
 * message-square and file-text. FieldCheck, UndoArrow and LimitAlert adapt
 * check, corner-up-left and alert-octagon: https://github.com/feathericons/feather
 * The MIT License (MIT)
 * Copyright (c) 2013-2023 Cole Bemis
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
function FieldGlyph({ children, strokeWidth = 1.5, ...props }: IconProps) {
  return (
    <Frame grid={24} size={16} stroke="currentColor" strokeWidth={Number(strokeWidth)} strokeLinecap="round" strokeLinejoin="round" {...props}>
      {children}
    </Frame>
  );
}

export function CopySheets(props: IconProps) {
  return (
    <FieldGlyph {...props}>
      <rect x="8" y="8" width="14" height="14" rx="2" />
      <path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2" />
    </FieldGlyph>
  );
}

export function FieldSearch(props: IconProps) {
  return (
    <FieldGlyph {...props}>
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21 16.65 16.65" />
    </FieldGlyph>
  );
}

export function FieldChevron(props: IconProps) {
  return <FieldGlyph {...props}><polyline points="6 9 12 15 18 9" /></FieldGlyph>;
}

export function FieldArrows(props: IconProps) {
  return <FieldGlyph {...props}><path d="m7 9 5-5 5 5m-10 6 5 5 5-5" /></FieldGlyph>;
}

export function FieldCheck(props: IconProps) {
  return <FieldGlyph {...props}><polyline points="20 6 9 17 4 12" /></FieldGlyph>;
}

export function UndoArrow(props: IconProps) {
  return <FieldGlyph {...props}><polyline points="9 14 4 9 9 4" /><path d="M4 9h10a5.5 5.5 0 0 1 0 11h-3" /></FieldGlyph>;
}

/** Takes back the last character: a keypad's own key, not the undo of an act. Adapts Feather's delete. */
export function EraseBack(props: IconProps) {
  return <FieldGlyph {...props}><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM18 9l-6 6m0-6 6 6" /></FieldGlyph>;
}

export function LimitAlert(props: IconProps) {
  return (
    <FieldGlyph {...props}>
      <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86" />
      <path d="M12 8v4m0 4h.01" />
    </FieldGlyph>
  );
}

export function Database(props: IconProps) {
  return (
    <FieldGlyph {...props}>
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </FieldGlyph>
  );
}

/** One square bubble, where a person writes an answer of their own. */
export function SpeechSquare(props: IconProps) {
  return <FieldGlyph {...props}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></FieldGlyph>;
}

export function FileLines(props: IconProps) {
  return (
    <FieldGlyph {...props}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 9h2M8 13h8M8 17h8" />
    </FieldGlyph>
  );
}

/** The up-down chevrons of a menu that opens from a word ("Todos ⌃⌄"): two short chevrons close together, for a 16 px box. */
export function SelectChevrons({ strokeWidth = 1.4, ...props }: IconProps) {
  return (
    <Frame grid={16} stroke="currentColor" strokeWidth={Number(strokeWidth)} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5.05 6.2 8 3.4l2.95 2.8" />
      <path d="M5.05 10.2 8 13l2.95-2.8" />
    </Frame>
  );
}

/** The check of a menu row that is on: a short tick, 9 wide, a 1.6 stroke on its 16 grid. */
export function Tick({ strokeWidth = 1.6, ...props }: IconProps) {
  return (
    <Frame grid={16} stroke="currentColor" strokeWidth={Number(strokeWidth)} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3.9 8.3 6.7 11l5.4-6.2" />
    </Frame>
  );
}

/** A column that is shown: an open eye as the columns menu draws it, an almond 15 wide and 11 tall and a ring for the pupil, on a 16 grid. */
export function EyeOn({ strokeWidth = 1.3, ...props }: IconProps) {
  return (
    <Frame grid={16} stroke="currentColor" strokeWidth={Number(strokeWidth)} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M1.1 8C2.45 4.55 4.95 2.9 8 2.9s5.55 1.65 6.9 5.1c-1.35 3.45-3.85 5.1-6.9 5.1S2.45 11.45 1.1 8Z" />
      <path d="M8 10.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z" />
    </Frame>
  );
}

/** A column that is hidden: the same eye struck through from the lower left (the pack's closed eye is a lid, not a slash). */
export function EyeSlash({ strokeWidth = 1.3, ...props }: IconProps) {
  return (
    <Frame grid={16} stroke="currentColor" strokeWidth={Number(strokeWidth)} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M1.1 8C2.45 4.55 4.95 2.9 8 2.9s5.55 1.65 6.9 5.1c-1.35 3.45-3.85 5.1-6.9 5.1S2.45 11.45 1.1 8Z" />
      <path d="M8 10.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z" />
      <path d="M2.9 14.1 13.1 1.9" />
    </Frame>
  );
}

/** The handle of a column in the columns menu: two columns of three small round dots, 4 apart across and 4.8 down, on a 16 grid. */
export function GripDots(props: Omit<IconProps, "strokeWidth">) {
  return (
    <Frame grid={16} {...props}>
      {[6.05, 9.95].flatMap((cx) => [3.2, 8, 12.8].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.2" fill="currentColor" />))}
    </Frame>
  );
}

/** Order by: one arrow up and one down, side by side (the head of the columns menu). */
export function SortArrows(props: IconProps) {
  return <Stroked paths={["M5.75 15.25v-12", "M2.75 6.25 5.75 3.25l3 3", "M12.25 2.75v12", "M9.25 11.75l3 3 3-3"]} {...props} />;
}

/**
 * What a state has reached, said by its mark in a status badge: a filled disc
 * for done, a ring for not started or waiting on a person, a ring with a bar across
 * along the diagonal for under way. A 16 grid, the size of a badge's glyph box.
 */
export function ProgressComplete(props: Omit<IconProps, "strokeWidth">) {
  return (
    <Frame grid={16} {...props}>
      <circle cx="8" cy="8" r="3.9" fill="currentColor" />
    </Frame>
  );
}

export function ProgressNone(props: Omit<IconProps, "strokeWidth">) {
  return (
    <Frame grid={16} {...props}>
      <circle cx="8" cy="8" r="3.3" stroke="currentColor" strokeWidth="1.5" />
    </Frame>
  );
}

export function ProgressPartial(props: Omit<IconProps, "strokeWidth">) {
  return (
    <Frame grid={16} {...props}>
      <circle cx="8" cy="8" r="3.3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.8 5.8 10.2 10.2" stroke="currentColor" strokeWidth="1.75" />
    </Frame>
  );
}

/** Late, failed, lapsed: a filled disc, larger than the other marks, with the "!" cut out of it. */
export function ProgressAlert(props: Omit<IconProps, "strokeWidth">) {
  return (
    <Frame grid={16} {...props}>
      <path fillRule="evenodd" fill="currentColor" d="M8 1.75a6.25 6.25 0 1 0 0 12.5a6.25 6.25 0 0 0 0-12.5ZM7.1 4.6h1.8l-.25 4.1h-1.3ZM8 9.75a.95.95 0 1 1 0 1.9a.95.95 0 0 1 0-1.9Z" />
    </Frame>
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

/** A lorry, drawn here on the platform's 24 grid: the pack has none. */
export function Truck({ strokeWidth = STROKE, ...props }: IconProps) {
  return (
    <Frame grid={24} stroke="currentColor" strokeWidth={(Number(strokeWidth) * 24) / 18} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4.9 17.5H3.75a1 1 0 0 1-1-1V7.25a1 1 0 0 1 1-1h8.5a1 1 0 0 1 1 1V17" />
      <path d="M13.25 9.75h3.4a1 1 0 0 1 .8.4l3 4a1 1 0 0 1 .2.6v1.75a1 1 0 0 1-1 1h-.55" />
      <path d="M9.1 17.5h5.8" />
      <circle cx="7" cy="17.5" r="2.1" />
      <circle cx="17" cy="17.5" r="2.1" />
    </Frame>
  );
}

/** A spanner, drawn here on the platform's 24 grid: the pack has none. */
export function Wrench({ strokeWidth = STROKE, ...props }: IconProps) {
  return (
    <Frame grid={24} stroke="currentColor" strokeWidth={(Number(strokeWidth) * 24) / 18} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M15.4 4.2a4.3 4.3 0 0 0-4.9 5.7l-6.2 6.2a2.1 2.1 0 0 0 3 3l6.2-6.2a4.3 4.3 0 0 0 5.7-4.9l-2.6 2.6-2.4-.6-.6-2.4z" />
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

/** The panel docked at the right: the sidebar glyph's twin, for the button that opens the copilot. */
export function PanelRight(props: Omit<IconProps, "strokeWidth">) {
  return (
    <Frame grid={16} stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" {...props}>
      <rect x="0.75" y="0.75" width="14.5" height="14.5" rx="3.75" />
      <path d="M12.1 3.6v8.8" />
    </Frame>
  );
}

/** Take the whole area: two corners pulling apart. */
export function Maximize(props: IconProps) {
  return <Stroked paths={["M10.5 2.75h4.75V7.5", "M15.25 2.75 10 8", "M7.5 15.25H2.75V10.5", "M2.75 15.25 8 10"]} {...props} />;
}

/** Give the area back: the same two corners pulling in. */
export function Minimize(props: IconProps) {
  return <Stroked paths={["M10.5 2.75V7.5h4.75", "M15.25 2.75 10.5 7.5", "M7.5 15.25V10.5H2.75", "M2.75 15.25 7.5 10.5"]} {...props} />;
}

/** Earlier conversations: a clock face with its hands and the counter-clockwise arrow (the set's `History` is a dotted circle). */
export function ClockHistory(props: IconProps) {
  return <Stroked paths={["M2.25 9a6.75 6.75 0 1 0 6.75-6.75 7.3 7.3 0 0 0-5.05 2.05L2.25 6", "M2.25 2.25V6h3.75", "M9 5.25V9l3 1.5"]} {...props} />;
}

/** A search made before: a clock face with its two hands. */
export function RecentClock(props: IconProps) {
  return <Stroked paths={["M9 1.75a7.25 7.25 0 1 1 0 14.5 7.25 7.25 0 0 1 0-14.5Z", "M9 4.75V9l2.75 1.75"]} {...props} />;
}

/** The Enter key: a line down that turns back to the left. */
export function EnterKey(props: IconProps) {
  return <Stroked paths={["M14.25 3.75v5.5a2 2 0 0 1-2 2H4", "M7 8 3.75 11.25 7 14.5"]} {...props} />;
}

/** Narrow by kind: three lines, each shorter than the one above. */
export function FilterLines(props: IconProps) {
  return <Stroked paths={["M2.75 4.75h12.5", "M5 9h8", "M7.25 13.25h3.5"]} {...props} />;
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
