import {
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  FileCheck2,
  FilePlus2,
  FileText,
  FolderLock,
  FolderUp,
  GitPullRequest,
  HelpCircle,
  History,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  MessageSquareWarning,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
  XCircle,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  FileCheck2,
  FilePlus2,
  FileText,
  FolderLock,
  FolderUp,
  GitPullRequest,
  History,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  MessageSquareQuestion: HelpCircle,
  MessageSquareWarning,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
  XCircle,
};

export function NavIcon({
  name,
  className = "size-4",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] ?? LayoutDashboard;
  return <Icon className={className} />;
}
