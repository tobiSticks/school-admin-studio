/**
 * AppSidebar Component
 * Premium navigation sidebar for Super Admin dashboard
 * Features luxury gradient branding, glow accents, and refined navigation
 */

import { LayoutDashboard, School, Users, Settings, BarChart3, FileText, Crown, Sparkles } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const navigationItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Schools", url: "/schools", icon: School },
  { title: "Users", url: "/users", icon: Users },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "Reports", url: "/reports", icon: FileText },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const { open } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;

  const isActive = (path: string) => {
    if (path === "/") return currentPath === "/";
    return currentPath.startsWith(path);
  };

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      {/* Luxurious gradient background overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "var(--gradient-sidebar)" }}
      />
      {/* Subtle top glow accent */}
      <div className="absolute top-0 left-0 right-0 h-32 pointer-events-none opacity-40 bg-gradient-to-b from-primary/20 to-transparent" />

      <SidebarContent className="relative z-10">
        {/* Premium Branding */}
        <div className="px-4 pt-6 pb-5">
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-primary to-accent shadow-lg shadow-primary/25 shrink-0">
              <School className="h-6 w-6 text-primary-foreground" />
              {/* Glow ring */}
              <div className="absolute inset-0 rounded-xl ring-1 ring-white/10" />
            </div>
            {open && (
              <div className="overflow-hidden">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base font-bold tracking-tight text-sidebar-foreground">SchoolHub</h2>
                  <Sparkles className="h-3.5 w-3.5 text-primary/80" />
                </div>
                <p className="text-[11px] font-medium tracking-wider uppercase text-sidebar-muted">Super Admin</p>
              </div>
            )}
          </div>
        </div>

        {/* Elegant separator */}
        <div className="mx-4 mb-2">
          <div className="h-px bg-gradient-to-r from-transparent via-sidebar-border to-transparent" />
        </div>

        {/* Main navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-semibold tracking-[0.15em] uppercase text-sidebar-muted px-4">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="px-2 space-y-0.5">
              {navigationItems.map((item) => {
                const active = isActive(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={active}>
                      <NavLink
                        to={item.url}
                        end={item.url === "/"}
                        className={`
                          group/nav-item flex items-center gap-3 rounded-lg px-3 py-2.5
                          transition-all duration-200 ease-out
                          ${active
                            ? "bg-gradient-to-r from-primary/20 to-accent/10 text-sidebar-active-foreground shadow-sm shadow-primary/10 border border-primary/15"
                            : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-hover border border-transparent"
                          }
                        `}
                      >
                        <div className={`
                          relative flex items-center justify-center
                          ${active ? "text-primary" : "text-sidebar-muted group-hover/nav-item:text-sidebar-foreground"}
                          transition-colors duration-200
                        `}>
                          <item.icon className="h-[18px] w-[18px]" />
                          {active && (
                            <div className="absolute inset-0 blur-md bg-primary/30 rounded-full" />
                          )}
                        </div>
                        <span className={`text-sm font-medium ${active ? "text-sidebar-foreground" : ""}`}>
                          {item.title}
                        </span>
                        {active && (
                          <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary shadow-sm shadow-primary/50" />
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Bottom branding accent */}
        {open && (
          <div className="px-4 pb-5">
            <div className="rounded-xl p-3.5 border border-sidebar-border/60 bg-gradient-to-br from-sidebar-accent/50 to-transparent">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15">
                  <Crown className="h-4 w-4 text-primary" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-semibold text-sidebar-foreground">Enterprise Plan</p>
                  <p className="text-[10px] text-sidebar-muted truncate">Unlimited schools & users</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
