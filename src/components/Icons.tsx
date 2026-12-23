import {
  Activity,
  Award,
  Bird,
  BookOpen,
  Calculator,
  Calendar,
  CheckCircle2,
  Compass,
  Cpu,
  Crown,
  Flame,
  Footprints,
  Frame,
  Globe,
  Heart,
  Leaf,
  Map,
  Palette,
  PawPrint,
  Puzzle,
  RefreshCw,
  Ribbon,
  Search,
  Shield,
  Star,
  Sun,
  Trophy,
} from 'lucide-react';

const ICON_MAP = {
  Activity,
  Award,
  Bird,
  BookOpen,
  Calculator,
  Calendar,
  CheckCircle2,
  Compass,
  Cpu,
  Crown,
  Flame,
  Footprints,
  Frame,
  Globe,
  Heart,
  Leaf,
  Map,
  Palette,
  PawPrint,
  Puzzle,
  RefreshCw,
  Ribbon,
  Search,
  Shield,
  Star,
  Sun,
  Trophy,
} as const;

export type IconName = keyof typeof ICON_MAP;

export function DynamicIcon({
  name,
  className = 'w-5 h-5',
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const Icon = ICON_MAP[name as IconName] ?? Star;
  return <Icon className={className} style={style} aria-hidden="true" />;
}
