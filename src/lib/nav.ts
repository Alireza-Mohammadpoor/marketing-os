import {
  BarChart3, Building2, CalendarDays, ClipboardCheck, LayoutDashboard,
  ListChecks, Megaphone, Settings, Sparkles, Users, type LucideIcon,
} from 'lucide-react';

export type NavItem = { label: string; href: string; icon: LucideIcon; phase?: string };

// Items with a `phase` are not built yet and render as disabled (never as dead links).
export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Businesses', href: '/businesses', icon: Building2 },
  { label: 'Campaigns', href: '/campaigns', icon: Megaphone },
  { label: 'AI Strategist', href: '/strategist', icon: Sparkles },
  { label: 'Decision Center', href: '/decisions', icon: ClipboardCheck },
  { label: 'Marketing Calendar', href: '/calendar', icon: CalendarDays },
  { label: 'Tasks', href: '/tasks', icon: ListChecks },
  { label: 'Leads', href: '/leads', icon: Users },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Settings', href: '/settings', icon: Settings },
];
