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
    <Sidebar collapsible="icon" className="border-r-0 [&_[data-sidebar=sidebar]]:!bg-[hsl(228,45%,7%)]">
      {/* Luxurious gradient background overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{ background: "linear-gradient(180deg, hsl(228 40% 12%) 0%, hsl(228 45% 5%) 100%)" }}
      />
      {/* Subtle top glow accent */}
      <div className="absolute top-0 left-0 right-0 h-40 pointer-events-none z-[2] opacity-50 bg-gradient-to-b from-[hsl(217,91%,55%,0.15)] to-transparent" />
      {/* Side glow line */}
      <div className="absolute top-0 right-0 bottom-0 w-px pointer-events-none z-[2] bg-gradient-to-b from-[hsl(217,91%,55%,0.3)] via-[hsl(262,83%,58%,0.15)] to-transparent" />

      <SidebarContent className="relative z-10">
        {/* Premium Branding */}
        <div className="px-4 pt-7 pb-6">
          <div className="flex items-center gap-3">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-xl shrink-0 overflow-hidden"
              style={{ background: "linear-gradient(135deg, hsl(217,91%,55%), hsl(262,83%,58%))" }}>
              <School className="h-6 w-6 text-white relative z-10" />
              {/* Inner glow */}
              <div className="absolute inset-0 rounded-xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]" />
              {/* Outer glow */}
              <div className="absolute -inset-1 rounded-xl blur-lg opacity-40"
                style={{ background: "linear-gradient(135deg, hsl(217,91%,55%), hsl(262,83%,58%))" }} />
            </div>
            {open && (
              <div className="overflow-hidden">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base font-bold tracking-tight text-white">SchoolHub</h2>
                  <Sparkles className="h-3.5 w-3.5 text-[hsl(217,91%,65%)]" />
                </div>
                <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[hsl(220,20%,55%)]">Super Admin</p>
              </div>
            )}
          </div>
        </div>

        {/* Elegant separator */}
        <div className="mx-4 mb-3">
          <div className="h-px" style={{ background: "linear-gradient(90deg, transparent, hsl(217,91%,55%,0.3), hsl(262,83%,58%,0.2), transparent)" }} />
        </div>

        {/* Main navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[hsl(220,20%,45%)] px-4 mb-1">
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
                          group/nav-item flex items-center gap-3 rounded-xl px-3 py-2.5
                          transition-all duration-300 ease-out relative overflow-hidden
                          ${active
                            ? "text-white border border-[hsl(217,91%,55%,0.25)]"
                            : "text-[hsl(220,20%,65%)] hover:text-white hover:bg-white/[0.04] border border-transparent"
                          }
                        `}
                        style={active ? {
                          background: "linear-gradient(135deg, hsl(217,91%,55%,0.15), hsl(262,83%,58%,0.08))",
                          boxShadow: "0 0 20px hsl(217,91%,55%,0.1), inset 0 1px 0 hsl(217,91%,55%,0.1)"
                        } : undefined}
                      >
                        <div className={`
                          relative flex items-center justify-center
                          ${active ? "text-[hsl(217,91%,70%)]" : "text-[hsl(220,20%,50%)] group-hover/nav-item:text-[hsl(220,20%,75%)]"}
                          transition-colors duration-300
                        `}>
                          <item.icon className="h-[18px] w-[18px] relative z-10" />
                          {active && (
                            <div className="absolute -inset-1 blur-lg bg-[hsl(217,91%,55%,0.4)] rounded-full" />
                          )}
                        </div>
                        <span className={`text-[13px] font-medium ${active ? "text-white" : ""}`}>
                          {item.title}
                        </span>
                        {active && (
                          <div className="ml-auto flex items-center gap-1">
                            <div className="h-1.5 w-1.5 rounded-full bg-[hsl(217,91%,60%)] shadow-[0_0_6px_hsl(217,91%,55%,0.6)]" />
                          </div>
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
            <div className="rounded-xl p-3.5 border border-[hsl(217,91%,55%,0.12)] overflow-hidden relative"
              style={{ background: "linear-gradient(135deg, hsl(228,30%,12%), hsl(228,35%,9%))" }}>
              {/* Subtle inner glow */}
              <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-[hsl(217,91%,55%,0.06)] to-transparent pointer-events-none" />
              <div className="flex items-center gap-2.5 relative z-10">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg"
                  style={{ background: "linear-gradient(135deg, hsl(217,91%,55%,0.2), hsl(262,83%,58%,0.15))" }}>
                  <Crown className="h-4 w-4 text-[hsl(217,91%,65%)]" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-semibold text-white/90">Enterprise Plan</p>
                  <p className="text-[10px] text-[hsl(220,20%,50%)] truncate">Unlimited schools & users</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
