import Minus from '@lucide/svelte/icons/minus';
import LocateFixed from '@lucide/svelte/icons/locate-fixed';
import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
import CircleAlert from '@lucide/svelte/icons/circle-alert';
import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
import Archive from '@lucide/svelte/icons/archive';
import Grid2X2 from '@lucide/svelte/icons/grid-2x2';
import ArrowDown from '@lucide/svelte/icons/arrow-down';
import ArrowUp from '@lucide/svelte/icons/arrow-up';
import ArrowLeft from '@lucide/svelte/icons/arrow-left';
import ArrowRight from '@lucide/svelte/icons/arrow-right';
import ArrowDownLeft from '@lucide/svelte/icons/arrow-down-left';
import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
import BadgeCheck from '@lucide/svelte/icons/badge-check';
import Bell from '@lucide/svelte/icons/bell';
import Box from '@lucide/svelte/icons/box';
import Calendar from '@lucide/svelte/icons/calendar';
import Check from '@lucide/svelte/icons/check';
import CircleCheck from '@lucide/svelte/icons/circle-check';
import ChevronDown from '@lucide/svelte/icons/chevron-down';
import ChevronLeft from '@lucide/svelte/icons/chevron-left';
import ChevronRight from '@lucide/svelte/icons/chevron-right';
import ChevronUp from '@lucide/svelte/icons/chevron-up';
import ChevronsUpDown from '@lucide/svelte/icons/chevrons-up-down';
import CircleHelp from '@lucide/svelte/icons/circle-help';
import CirclePlus from '@lucide/svelte/icons/circle-plus';
import CircleX from '@lucide/svelte/icons/circle-x';
import Clock from '@lucide/svelte/icons/clock';
import Code from '@lucide/svelte/icons/code';
import Columns3 from '@lucide/svelte/icons/columns-3';
import Copy from '@lucide/svelte/icons/copy';
import Download from '@lucide/svelte/icons/download';
import Eye from '@lucide/svelte/icons/eye';
import EyeOff from '@lucide/svelte/icons/eye-off';
import GripVertical from '@lucide/svelte/icons/grip-vertical';
import House from '@lucide/svelte/icons/house';
import Image from '@lucide/svelte/icons/image';
import Info from '@lucide/svelte/icons/info';
import LayoutPanelTop from '@lucide/svelte/icons/layout-panel-top';
import LayoutTemplate from '@lucide/svelte/icons/layout-template';
import ListFilter from '@lucide/svelte/icons/list-filter';
import Lock from '@lucide/svelte/icons/lock';
import LogOut from '@lucide/svelte/icons/log-out';
import Mail from '@lucide/svelte/icons/mail';
import Maximize2 from '@lucide/svelte/icons/maximize-2';
import Merge from '@lucide/svelte/icons/merge';
import Minimize2 from '@lucide/svelte/icons/minimize-2';
import MoreHorizontal from '@lucide/svelte/icons/more-horizontal';
import MousePointer2 from '@lucide/svelte/icons/mouse-pointer-2';
import Package from '@lucide/svelte/icons/package';
import Pencil from '@lucide/svelte/icons/pencil';
import Pin from '@lucide/svelte/icons/pin';
import Printer from '@lucide/svelte/icons/printer';
import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
import Search from '@lucide/svelte/icons/search';
import Settings from '@lucide/svelte/icons/settings';
import ShoppingBag from '@lucide/svelte/icons/shopping-bag';
import Store from '@lucide/svelte/icons/store';
import Tag from '@lucide/svelte/icons/tag';
import Trash2 from '@lucide/svelte/icons/trash-2';
import Truck from '@lucide/svelte/icons/truck';
import Type from '@lucide/svelte/icons/type';
import User from '@lucide/svelte/icons/user';
import X from '@lucide/svelte/icons/x';
import FileText from '@lucide/svelte/icons/file-text';
import Circle from '@lucide/svelte/icons/circle';
import ExternalLink from '@lucide/svelte/icons/external-link';
import type { IconSource } from '../lib/components/content/icon-source';

/** Lucide defaults and compatibility aliases. No Shopify SVG assets are shipped. */
export const icons: Readonly<Record<string, Exclude<IconSource, string>>> = {
  filter: ListFilter,
  adjust: SlidersHorizontal,
  'alert-circle': CircleAlert,
  'alert-triangle': TriangleAlert,
  archive: Archive,
  apps: Grid2X2,
  'arrow-down': ArrowDown,
  'arrow-up': ArrowUp,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  incoming: ArrowDownLeft,
  'arrow-diagonal': ArrowUpRight,
  'check-circle': CircleCheck,
  'badge-check': BadgeCheck,
  notification: Bell,
  box: Box,
  calendar: Calendar,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-up': ChevronUp,
  select: ChevronsUpDown,
  'question-circle': CircleHelp,
  'plus-circle': CirclePlus,
  'x-circle': CircleX,
  clock: Clock,
  code: Code,
  'layout-columns3': Columns3,
  duplicate: Copy,
  clipboard: Copy,
  export: Download,
  download: Download,
  view: Eye,
  eye: Eye,
  hide: EyeOff,
  'drag-handle': GripVertical,
  home: House,
  image: Image,
  info: Info,
  'layout-block': LayoutPanelTop,
  'layout-blocks': LayoutPanelTop,
  layout: LayoutTemplate,
  forms: ListFilter,
  lock: Lock,
  'person-exit': LogOut,
  email: Mail,
  expand: Maximize2,
  contract: Minimize2,
  'menu-horizontal': MoreHorizontal,
  merge: Merge,
  cursor: MousePointer2,
  product: Package,
  package: Package,
  'catalog-product': Package,
  catalog: Package,
  edit: Pencil,
  pin: Pin,
  print: Printer,
  reset: RotateCcw,
  search: Search,
  settings: Settings,
  order: ShoppingBag,
  store: Store,
  tag: Tag,
  delete: Trash2,
  delivery: Truck,
  text: Type,
  profile: User,
  person: User,
  x: X,
  plus: CirclePlus,
  minus: Minus,
  locate: LocateFixed,
  'cursor-banner': LayoutTemplate,
  overlay: LayoutTemplate,
  external: ExternalLink,
  document: FileText,
  circle: Circle,
};
