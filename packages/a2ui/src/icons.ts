import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Bot, Briefcase, Calendar, Check, ChevronDown, ChevronLeft, ChevronRight,
  ChevronUp, ChevronsUpDown, CircleAlert, CircleCheck, CircleX, Clock, Code, Copy, Download, Ellipsis,
  ExternalLink, Eye, EyeOff, FileText, Funnel, Globe, Headphones, Heart, House, Image, Info, Languages, Layers,
  LayoutGrid, Link, List, LoaderCircle, Mail, MapPin, Maximize2, Menu, MessageCircle, Mic, Minimize2, Minus,
  Monitor, Moon, Music, Palette, Pause, Play, Plus, Quote, RefreshCw, Search, Send, Settings, Share2, SkipBack,
  SkipForward, Sparkles, Star, Sun, Tag, TriangleAlert, Upload, User, Users, Volume2, VolumeX, X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/**
 * Icon names a message may use, mapped to the Lucide component that @aristocraft/ui takes (JSON cannot carry a
 * function). The names are the curated set in packages/ui/icons.json; catalog.test.ts fails when they differ.
 */
export const icons = {
  // navigation
  menu: Menu,
  x: X,
  'chevron-down': ChevronDown,
  'chevron-up': ChevronUp,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevrons-up-down': ChevronsUpDown,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  'arrow-down': ArrowDown,
  'arrow-up-right': ArrowUpRight,
  'external-link': ExternalLink,
  house: House,
  ellipsis: Ellipsis,
  // action
  search: Search,
  plus: Plus,
  minus: Minus,
  check: Check,
  copy: Copy,
  link: Link,
  download: Download,
  upload: Upload,
  'share-2': Share2,
  'refresh-cw': RefreshCw,
  funnel: Funnel,
  settings: Settings,
  'maximize-2': Maximize2,
  'minimize-2': Minimize2,
  eye: Eye,
  'eye-off': EyeOff,
  // status
  info: Info,
  'circle-check': CircleCheck,
  'circle-alert': CircleAlert,
  'triangle-alert': TriangleAlert,
  'circle-x': CircleX,
  'loader-circle': LoaderCircle,
  // communication
  mail: Mail,
  send: Send,
  'message-circle': MessageCircle,
  bot: Bot,
  sparkles: Sparkles,
  quote: Quote,
  // content
  calendar: Calendar,
  clock: Clock,
  'map-pin': MapPin,
  tag: Tag,
  'file-text': FileText,
  image: Image,
  'layout-grid': LayoutGrid,
  list: List,
  layers: Layers,
  palette: Palette,
  code: Code,
  briefcase: Briefcase,
  user: User,
  users: Users,
  heart: Heart,
  star: Star,
  // media
  play: Play,
  pause: Pause,
  'skip-back': SkipBack,
  'skip-forward': SkipForward,
  music: Music,
  headphones: Headphones,
  mic: Mic,
  'volume-2': Volume2,
  'volume-x': VolumeX,
  // system
  sun: Sun,
  moon: Moon,
  monitor: Monitor,
  globe: Globe,
  languages: Languages,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;
