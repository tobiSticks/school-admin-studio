import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Shield,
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
  Settings,
  Database,
  Wrench,
  UserCheck,
  ShoppingBag,
} from "lucide-react";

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
import { ChevronDown } from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, link: "/" },
  { name: "CyberSentinel", icon: Shield, link: "/cybersentinel" },
  { name: "Analytics", icon: BarChart3, link: "/analytics" },
  { name: "Notifications", icon: Bell, link: "/notifications" },
  {
    name: "Administrative Modules",
    icon: UserCog,
    dropdown: [
      { name: "Admission & Enrollment", link: "/admin/admission" },
      { name: "Student List", link: "/admin/student-list" },
      { name: "Parent Database", link: "/admin/parent-database" },
      { name: "Attendance Management", link: "/admin/attendance" },
      { name: "Student Information", link: "/admin/student-info" },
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
      { name: "Accounting & Finance", link: "/finance/accounting" },
      { name: "Inventory & Assets", link: "/finance/inventory" },
      { name: "Library Management", link: "/finance/library" },
      { name: "Transport Management", link: "/finance/transport" },
      { name: "Hostel/Boarding", link: "/finance/hostel" },
    ],
  },
  {
    name: "Communication",
    icon: MessageSquare,
    dropdown: [
      { name: "Parent Portal", link: "/communication/parent-portal" },
      { name: "Student Portal", link: "/communication/student-portal" },
      { name: "Teacher Portal", link: "/communication/teacher-portal" },
      { name: "Notifications & Alerts", link: "/communication/notifications" },
      { name: "Event & Calendar", link: "/communication/events" },
      { name: "Chat", link: "/communication/chat" },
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
  { name: "Holiday Alert", icon: Palmtree, link: "/holiday-alert" },
  { name: "Announcement", icon: Megaphone, link: "/announcement" },
  { name: "Customize", icon: Wrench, link: "/customize" },
  { name: "Settings", icon: Settings, link: "/settings" },
  { name: "Backups", icon: Database, link: "/backups" },
];

export function AppSidebar() {
  const { open } = useSidebar();

  return (
    <Sidebar collapsible="icon">
      <SidebarContent className="gap-0">
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-primary">
            Main Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) =>
                item.dropdown ? (
                  <Collapsible key={item.name} asChild className="group/collapsible">
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton tooltip={item.name}>
                          <item.icon className="h-4 w-4" />
                          <span>{item.name}</span>
                          <ChevronDown className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.dropdown.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.name}>
                              <SidebarMenuSubButton asChild>
                                <NavLink
                                  to={subItem.link}
                                  className={({ isActive }) =>
                                    isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : ""
                                  }
                                >
                                  <span>{subItem.name}</span>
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
                        className={({ isActive }) =>
                          isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : ""
                        }
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
