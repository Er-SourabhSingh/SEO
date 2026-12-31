import { AlignLeft, Bot, CalendarDays, CreditCard, FolderHeart, Gauge, Hash, KeyRound, LayoutDashboard, LifeBuoy, Lightbulb, MessageSquareText, ScanSearch, Search, Settings, Tags, Type, UserRound, Users, Zap, Camera, Play, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; ownerOnly?: boolean };
export const NAV: { title: string; items: NavItem[] }[] = [
  { title: "Studio", items: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/youtube", label: "YouTube SEO Studio", icon: Play },
    { href: "/instagram", label: "Instagram SEO Studio", icon: Camera },
    { href: "/assistant", label: "AI Chat Assistant", icon: Bot },
  ] },
  { title: "Generate", items: [
    { href: "/tools/titles", label: "Title Generator", icon: Type },
    { href: "/tools/description", label: "Descriptions", icon: AlignLeft },
    { href: "/tools/hashtags", label: "Hashtags", icon: Hash },
    { href: "/tools/tags", label: "Tags", icon: Tags },
    { href: "/tools/captions", label: "Captions", icon: MessageSquareText },
    { href: "/tools/bio", label: "Bio Optimizer", icon: UserRound },
    { href: "/tools/hooks", label: "Hooks", icon: Zap },
    { href: "/tools/ideas", label: "Content Ideas", icon: Lightbulb },
  ] },
  { title: "Research", items: [
    { href: "/keywords", label: "Keyword Research", icon: Search },
    { href: "/seo-analyzer", label: "SEO Analyzer", icon: Gauge },
    { href: "/tag-analyzer", label: "Tag Analyzer", icon: ScanSearch },
    { href: "/competitors", label: "Competitor Research", icon: Users },
  ] },
  { title: "Plan", items: [
    { href: "/projects", label: "Saved Projects", icon: FolderHeart },
    { href: "/calendar", label: "Content Calendar", icon: CalendarDays },
  ] },
  { title: "Account", items: [
    { href: "/settings", label: "Settings", icon: Settings },
    { href: "/settings/api", label: "API Configuration", icon: KeyRound, ownerOnly: true },
    { href: "/billing", label: "Pricing", icon: CreditCard },
    { href: "/help", label: "Help & Support", icon: LifeBuoy },
  ] },
];
