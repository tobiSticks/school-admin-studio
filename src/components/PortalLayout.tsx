import { useState, useEffect } from "react";
import { useSettings } from "@/modules/settings/contexts/SettingsContext";
import { useNavigate } from "react-router-dom";
import { ScrollingAnnouncementBar } from "@/modules/announcements/components/ScrollingAnnouncementBar";
import { HolidayAlertBar } from "@/modules/announcements/components/HolidayAlertBar";
import {
  GraduationCap,
  LogOut,
  LayoutDashboard,
  Users,
  DollarSign,
  CalendarCheck,
  Mail,
  Calendar,
  Wallet,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Landmark,
  FileText,
  PieChart,
  Package,
  Shield,
  Calculator,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTenantAuth } from "@/modules/tenant/contexts/TenantAuthContext";
import { cn } from "@/lib/utils";

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const parentNavItems: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "children", label: "My Children", icon: Users },
  { id: "academic", label: "Academic", icon: BookOpen },
  { id: "fees", label: "Fees", icon: DollarSign },
  { id: "attendance", label: "Attendance", icon: CalendarCheck },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "events", label: "Events", icon: Calendar },
  { id: "wallet", label: "Wallet", icon: Wallet },
];

const studentNavItems: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "academics", label: "Academics", icon: BookOpen },
  { id: "assignments", label: "Assignments", icon: CalendarCheck },
  { id: "exams", label: "Exams", icon: GraduationCap },
  { id: "attendance", label: "Attendance", icon: CalendarCheck },
  { id: "timetable", label: "Timetable", icon: Calendar },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "profile", label: "Profile", icon: Users },
];

const teacherNavItems: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "classes", label: "Classes", icon: Users },
  { id: "assignments", label: "Assignments", icon: CalendarCheck },
  { id: "lessons", label: "Lesson Plans", icon: BookOpen },
  { id: "attendance", label: "Attendance", icon: CalendarCheck },
  { id: "messages", label: "Messages", icon: Mail },
];

const principalNavItems: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "staff", label: "Staff Performance", icon: Users },
  { id: "departments", label: "Departments", icon: GraduationCap },
  { id: "academic", label: "Academic", icon: BookOpen },
  { id: "approvals", label: "Approvals", icon: CalendarCheck },
  { id: "finance", label: "Finance", icon: DollarSign },
  { id: "events", label: "Events", icon: Calendar },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "reports", label: "Reports", icon: FileText },
];

const vicePrincipalNavItems: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "academic", label: "Academic Performance", icon: BookOpen },
  { id: "discipline", label: "Discipline", icon: Users },
  { id: "reports", label: "Teacher Reports", icon: CalendarCheck },
  { id: "teachers", label: "Teacher Performance", icon: GraduationCap },
  { id: "welfare", label: "Student Welfare", icon: Users },
  { id: "meetings", label: "Meetings", icon: Calendar },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "departments", label: "Departments", icon: BookOpen },
];

const bursarNavItems: NavItem[] = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard },
  { id: "billing", label: "Student Billing", icon: DollarSign },
  { id: "invoices", label: "Invoices & Receipts", icon: BookOpen },
  { id: "payments", label: "Payments", icon: Wallet },
  { id: "ledger", label: "Student Ledger", icon: BookOpen },
  { id: "expenses", label: "Expenses & Budget", icon: DollarSign },
  { id: "reports", label: "Reports & Analytics", icon: CalendarCheck },
  { id: "discounts", label: "Discounts", icon: GraduationCap },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "audit", label: "Audit Trail", icon: FileText },
];

const accountantNavItems: NavItem[] = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard },
  { id: "general-ledger", label: "General Ledger", icon: BookOpen },
  { id: "income-expense", label: "Income & Expense", icon: DollarSign },
  { id: "bank-cash", label: "Bank & Cash", icon: Landmark },
  { id: "reports", label: "Financial Reports", icon: FileText },
  { id: "budget", label: "Budget Management", icon: PieChart },
  { id: "payroll", label: "Payroll Overview", icon: Users },
  { id: "assets", label: "Assets & Liabilities", icon: Package },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "audit", label: "Audit Trail", icon: Shield },
];

const ministryNavItems: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "schools", label: "Schools", icon: BookOpen },
  { id: "academics", label: "Academics", icon: GraduationCap },
  { id: "finance", label: "Finance", icon: DollarSign },
  { id: "staff", label: "Staff", icon: Users },
  { id: "compliance", label: "Compliance", icon: Shield },
  { id: "reports", label: "Reports", icon: FileText },
  { id: "messages", label: "Messages", icon: Mail },
];

type PortalType = "parent" | "student" | "teacher" | "principal" | "vice-principal" | "bursar" | "accountant" | "ministry";

interface PortalLayoutProps {
  children: React.ReactNode;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  portalType?: PortalType;
}

export function PortalLayout({ children, activeTab = "overview", onTabChange, portalType = "parent" }: PortalLayoutProps) {
  const navigate = useNavigate();
  const { tenantUser, logout } = useTenantAuth();
  const [collapsed, setCollapsed] = useState(false);

  const navItemsMap: Record<PortalType, NavItem[]> = {
    accountant: accountantNavItems,
    bursar: bursarNavItems,
    "vice-principal": vicePrincipalNavItems,
    principal: principalNavItems,
    teacher: teacherNavItems,
    student: studentNavItems,
    parent: parentNavItems,
    ministry: ministryNavItems,
  };
  const portalTitleMap: Record<PortalType, string> = {
    accountant: "Accounting & Finance",
    bursar: "Bursar Portal",
    "vice-principal": "Vice Principal Portal",
    principal: "Principal Portal",
    teacher: "Teacher Portal",
    student: "Student Portal",
    parent: "Parent Portal",
    ministry: "Ministry of Education",
  };
  const defaultUserLabelMap: Record<PortalType, string> = {
    accountant: "Accountant",
    bursar: "Bursar",
    "vice-principal": "Vice Principal",
    principal: "Principal",
    teacher: "Teacher",
    student: "Student",
    parent: "Parent",
    ministry: "Ministry",
  };
  const navItems = navItemsMap[portalType];
  const portalTitle = portalTitleMap[portalType];
  const defaultUserLabel = defaultUserLabelMap[portalType];
  const { settings } = useSettings();

  const handleLogout = async () => {
    await logout();
    navigate('/tenant/login');
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return defaultUserLabel[0];
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Sidebar */}
      <aside className={cn(
        "flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300 shrink-0 sticky top-0",
        collapsed ? "w-16" : "w-64"
      )}>
        {/* Header */}
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            {portalType !== "ministry" && settings.school.schoolLogo ? (
              <img src={settings.school.schoolLogo} alt="School Logo" className="h-10 w-10 rounded-lg object-contain shrink-0" />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent shrink-0">
                <GraduationCap className="h-6 w-6 text-primary-foreground" />
              </div>
            )}
            {!collapsed && (
              <div className="overflow-hidden">
                <h1 className="font-bold text-lg text-sidebar-foreground truncate">{portalTitle}</h1>
                <p className="text-xs text-sidebar-foreground/60 truncate">iSOS School</p>
              </div>
            )}
          </div>
        </div>

        {/* User Info */}
        {!collapsed && (
          <div className="px-4 py-3 border-b border-sidebar-border bg-sidebar-accent/30">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold shrink-0">
                {getInitials(tenantUser?.full_name)}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-sidebar-foreground truncate">
                  {tenantUser?.full_name || defaultUserLabel}
                </p>
                <p className="text-xs text-sidebar-foreground/60 truncate">
                  {tenantUser?.email}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onTabChange?.(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span className="font-medium text-sm truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-2 border-t border-sidebar-border space-y-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            className={cn("w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent", collapsed && "justify-center")}
          >
            {collapsed ? <ChevronRight className="h-5 w-5" /> : <><ChevronLeft className="h-5 w-5 mr-2" /><span className="text-sm">Collapse</span></>}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className={cn("w-full justify-start text-destructive hover:bg-destructive/10", collapsed && "justify-center")}
          >
            <LogOut className="h-5 w-5" />
            {!collapsed && <span className="ml-2 text-sm">Sign Out</span>}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <HolidayAlertBar />
        <ScrollingAnnouncementBar
          canEdit={false}
          announcements={[
            { id: "1", title: "School Notice", content: "Welcome back! New term begins with exciting activities planned for all students.", category: "general", status: "active" },
            { id: "2", title: "Upcoming Event", content: "Annual Inter-House Sports Competition scheduled for next week. All students are encouraged to participate.", category: "events", status: "active" },
            { id: "3", title: "Important Update", content: "Parent-Teacher meeting scheduled for this Friday. Please check your portal for details.", category: "academic", status: "active" },
          ]}
        />
        {children}
      </main>
    </div>
  );
}
