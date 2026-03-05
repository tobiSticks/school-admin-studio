import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Shield,
  Wallet,
  BarChart3,
  Bell,
  UserCog,
  GraduationCap,
  DollarSign,
  MessageSquare,
  TrendingUp,
  Monitor,
  Image,
  Youtube,
  Building2,
  Users,
  Camera,
  Video,
  CreditCard,
  Palmtree,
  Megaphone,
  MessageSquareText,
  Settings,
  Database,
  Wrench,
  UserCheck,
  ShoppingBag,
  MessageCircle,
  LogOut,
  PenTool,
  Search,
  Banknote,
} from "lucide-react";
  Wallet,
  BarChart3,
  Bell,
  UserCog,
  GraduationCap,
  DollarSign,
  MessageSquare,
  TrendingUp,
  Monitor,
  Image,
  Youtube,
  Building2,
  Users,
  Camera,
  Video,
  CreditCard,
  Palmtree,
  Megaphone,
  MessageSquareText,
  Settings,
  Database,
  Wrench,
  UserCheck,
  ShoppingBag,
  MessageCircle,
  LogOut,
  PenTool,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useSettings } from "@/modules/settings/contexts/SettingsContext";
import { ChevronDown } from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, link: "/" },
  { name: "EasySign", icon: PenTool, link: "/easysign" },
  { name: "Quick Search", icon: Search, link: "/quick-search" },
  { name: "CyberSentinel", icon: Shield, link: "/cybersentinel" },
  { name: "Wallet", icon: Wallet, link: "/wallet" },
  { name: "Analytics", icon: BarChart3, link: "/analytics" },
  { name: "Notifications", icon: Bell, link: "/notifications" },
  { name: "Department", icon: Building2, link: "/departments" },
  {
    name: "User Management",
    icon: Users,
    dropdown: [
      { name: "User Registration", link: "/user-management/registration" },
      { name: "Staff Documentation", link: "/user-management/staff-documentation" },
      { name: "User Profile Management", link: "/user-management/profiles" },
      { name: "User Activity Monitoring", link: "/user-management/activity" },
      { name: "Password Management", link: "/user-management/passwords" },
      { name: "User Deactivation/Activation", link: "/user-management/status" },
    ],
  },
  {
    name: "Administrative Modules",
    icon: UserCog,
    dropdown: [
      { name: "Admission & Enrollment", link: "/admin/admission" },
      { name: "Student Information", link: "/admin/student-info" },
      { name: "Parent Database", link: "/admin/parent-database" },
      { name: "Attendance Management", link: "/admin/attendance" },
      { name: "Staff Management", link: "/admin/staff" },
    ],
  },
  {
    name: "Academic Modules",
    icon: GraduationCap,
    dropdown: [
      { name: "Timetable", link: "/academic/timetable" },
      { name: "BrainGenie AI", link: "/academic/braingenie" },
      { name: "Lesson Planning & Curriculum", link: "/academic/lesson-planning" },
      { name: "Assignments", link: "/academic/assignments" },
      { name: "Exams & Grading", link: "/academic/exams" },
      { name: "Library Management", link: "/academic/library" },
      { name: "Result & Report Generation", link: "/academic/results" },
      { name: "E-Learning", link: "/academic/elearning" },
      { name: "Section", link: "/academic/sections" },
      { name: "Subject", link: "/academic/subjects" },
      { name: "Term/Semester", link: "/academic/terms" },
      { name: "Class", link: "/academic/classes" },
      { name: "Class Teacher", link: "/academic/class-teacher" },
    ],
  },
  {
    name: "Finance & Administration",
    icon: DollarSign,
    dropdown: [
      { name: "Fee Management", link: "/finance/fee-management" },
      { name: "Billing & Payment", link: "/finance/billing-payment" },
      { name: "Receipt Management", link: "/finance/receipt-management" },
      { name: "Accounting & Finance", link: "/finance/accounting" },
      { name: "Inventory & Assets", link: "/finance/inventory" },
      { name: "Transport Management", link: "/finance/transport" },
      { name: "Hostel/Boarding", link: "/finance/hostel" },
    ],
  },
  {
    name: "User Portals",
    icon: MessageSquare,
    dropdown: [
      { name: "Parent", link: "/communication/parent-portal" },
      { name: "Student", link: "/communication/student-portal" },
      { name: "Teacher", link: "/communication/teacher-portal" },
      { name: "Principal", link: "/admin/principal-portal" },
      { name: "Vice Principal", link: "/admin/vice-principal-portal" },
      { name: "Bursar", link: "/finance/bursar-portal" },
      { name: "Accountant", link: "/finance/accountant-portal" },
      { name: "Admissions", link: "/admin/admissions-portal" },
      { name: "Academic Coordinator", link: "/admin/academic-coordinator-portal" },
      { name: "Examination Officer", link: "/admin/examination-officer-portal" },
      { name: "HR", link: "/admin/hr-portal" },
    ],
  },
  {
    name: "Communication",
    icon: MessageCircle,
    dropdown: [
      { name: "Chat", link: "/communication/chat" },
      { name: "Event & Calendar", link: "/communication/events" },
    ],
  },
  { name: "Promotion", icon: TrendingUp, link: "/promotion" },
  { name: "Alumni", icon: UserCheck, link: "/alumni" },
  { name: "CBT", icon: Monitor, link: "/cbt" },
  { name: "School Shop Management", icon: ShoppingBag, link: "/school-shop" },
  { name: "School Logo Manager", icon: Image, link: "/logo-manager" },
  { name: "Google Classroom", icon: Youtube, link: "/google-classroom" },
  { name: "Multi-Schools Management", icon: Building2, link: "/multi-schools" },
  { name: "Multi-Roles Management", icon: Users, link: "/multi-roles" },
  { name: "CCTV Monitoring", icon: Camera, link: "/cctv-monitoring" },
  { name: "Video Conference", icon: Video, link: "/video-conference" },
  { name: "Payment Gateways", icon: CreditCard, link: "/payment-gateways" },
  { name: "Payroll Management", icon: Banknote, link: "/payroll-management" },
  { name: "Holiday Alert", icon: Palmtree, link: "/holiday-alert" },
  { name: "Announcement", icon: Megaphone, link: "/announcement" },
  { name: "SMS", icon: MessageSquareText, link: "/sms" },
  { name: "Customize", icon: Wrench, link: "/customize" },
  { name: "Settings", icon: Settings, link: "/settings" },
  { name: "Backups", icon: Database, link: "/backups" },
];

export function AppSidebar() {
  const { open, isMobile, setOpenMobile } = useSidebar();
  const { settings } = useSettings();
  const { schoolName, schoolLogo } = settings.school;

  const handleMobileNavClick = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border/50">
      <SidebarContent className="gap-0 px-2 py-4">
        {/* Header Section */}
        <div className="px-4 pb-6 pt-2">
          <div className="flex items-center gap-3">
            {schoolLogo ? (
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl overflow-hidden shadow-lg">
                <img 
                  src={schoolLogo} 
                  alt={schoolName || "School Logo"} 
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sidebar-primary to-accent shadow-lg">
                <GraduationCap className="h-5 w-5 text-white" />
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-sidebar-primary/20 to-accent/20 blur-md" />
              </div>
            )}
            {open && (
              <div className="flex flex-col">
                <h2 className="text-sm font-bold text-sidebar-foreground leading-tight">{schoolName || "My School"}</h2>
              </div>
            )}
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className="px-4 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/50">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent className="mt-2">
            <SidebarMenu className="space-y-1">
              {menuItems.map((item) =>
                item.dropdown ? (
                  <Collapsible key={item.name} asChild className="group/collapsible">
                    <SidebarMenuItem className="pb-3 mb-3 border-b-[3px] border-sidebar-border">
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton 
                          tooltip={item.name}
                          className="group relative h-11 rounded-lg transition-all duration-300 hover:bg-sidebar-hover hover:shadow-md"
                        >
                          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-accent/50 transition-all duration-300 group-hover:bg-sidebar-primary/20 group-hover:scale-110">
                            <item.icon className="h-4 w-4 transition-all duration-300 group-hover:text-sidebar-primary" />
                          </div>
                          <span className="font-medium transition-colors duration-300 group-hover:text-sidebar-foreground">{item.name}</span>
                          <ChevronDown className="ml-auto h-4 w-4 transition-all duration-300 group-data-[state=open]/collapsible:rotate-180 group-hover:text-sidebar-primary" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="transition-all duration-300">
                        <SidebarMenuSub className="ml-6 mt-1 space-y-0.5 border-l-2 border-sidebar-border/30 pl-3">
                          {item.dropdown.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.name}>
                              <SidebarMenuSubButton asChild>
                                <NavLink
                                  to={subItem.link}
                                  onClick={handleMobileNavClick}
                                  className={({ isActive }) =>
                                    `group/submenu relative rounded-md px-3 py-2 text-sm transition-all duration-500 ease-in-out overflow-hidden hover:pr-2 ${
                                      isActive
                                        ? "bg-sidebar-active font-semibold text-sidebar-active-foreground shadow-lg shadow-sidebar-primary/30"
                                        : "text-sidebar-foreground/70 hover:bg-sidebar-hover hover:text-sidebar-foreground hover:scale-[1.02] hover:shadow-md"
                                    }`
                                  }
                                >
                                  {({ isActive }) => (
                                    <>
                                      {isActive && (
                                        <div className="absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-r-full bg-sidebar-primary animate-pulse" />
                                      )}
                                      <span className="relative block text-sm whitespace-normal break-words transition-all duration-500 ease-in-out">
                                        {subItem.name}
                                      </span>
                                    </>
                                  )}
                                </NavLink>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                ) : (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton asChild tooltip={item.name}>
                      <NavLink
                        to={item.link}
                        onClick={handleMobileNavClick}
                        className={({ isActive }) =>
                          `group relative flex items-center gap-3 rounded-lg px-3 py-2 min-h-[44px] transition-all duration-300 ${
                            isActive
                              ? "bg-sidebar-active text-sidebar-active-foreground shadow-lg shadow-sidebar-primary/30"
                              : "hover:bg-sidebar-hover hover:shadow-md"
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-sidebar-primary/10 to-transparent" />
                            )}
                            <div
                              className={`relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg transition-all duration-300 ${
                                isActive
                                  ? "bg-white/10 scale-110"
                                  : "bg-sidebar-accent/50 group-hover:bg-sidebar-primary/20 group-hover:scale-110"
                              }`}
                            >
                              <item.icon
                                className={`h-4 w-4 transition-all duration-300 ${
                                  isActive ? "text-white" : "group-hover:text-sidebar-primary"
                                }`}
                              />
                            </div>
                            <span
                              className={`relative font-medium transition-all duration-300 ${
                                isActive
                                  ? "text-white whitespace-normal break-words"
                                  : "group-hover:whitespace-normal group-hover:break-words group-hover:text-sidebar-foreground group-hover:animate-fade-in"
                              }`}
                            >
                              {item.name}
                            </span>
                            {isActive && (
                              <div className="absolute right-3 top-1/2 h-2 w-2 flex-shrink-0 -translate-y-1/2 rounded-full bg-white shadow-lg shadow-white/50 animate-pulse" />
                            )}
                          </>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Logout Section */}
        <div className="mt-auto px-4 py-4 border-t border-sidebar-border/50">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button 
                variant="outline" 
                className="w-full justify-start gap-3 h-11 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30"
              >
                <LogOut className="h-4 w-4" />
                {open && <span>Logout</span>}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to log out? You will need to sign in again to access your account.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={() => {
                    console.log('Logout confirmed');
                  }}
                >
                  Logout
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
