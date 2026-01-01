/**
 * DashboardHeader Component
 * 
 * Top header bar with horizontal navigation, search, and quick actions
 * All modules positioned at the top as per requirements
 * 
 * Created: 2025-10-18 12:00 PM
 * Author: John Doe
 */

import { Bell, Search, User, BookOpen } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Navigation items for top menu
const navigationItems = [
  { title: "Dashboard", url: "/" },
  { title: "Sections", url: "/sections" },
];

export function DashboardHeader() {
  // Current timestamp for header display
  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="border-b border-header-border bg-header">
      {/* Top row with logo, search, and actions */}
      <div className="h-16 flex items-center px-6 gap-4">
        {/* Logo and title */}
        <div className="flex items-center gap-3 mr-6">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-primary-foreground" />
          </div>
          <div className="hidden md:block">
            <h1 className="font-bold text-lg text-foreground">EduManage</h1>
            <p className="text-xs text-muted-foreground">Section Manager</p>
          </div>
        </div>

        {/* Search bar - central feature for quick lookup */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search sections, teachers, students..."
              className="pl-10 bg-muted border-border"
            />
          </div>
        </div>

        {/* Date display */}
        <div className="hidden lg:block text-sm text-muted-foreground">
          {currentDate}
        </div>

        {/* Quick actions - notifications and user profile */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="w-5 h-5" />
            {/* Notification badge - indicates unread notifications */}
            <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
          </Button>

          <Button variant="ghost" size="icon">
            <User className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Navigation menu row - all modules at the top */}
      <nav className="border-t border-header-border bg-muted/30">
        <div className="px-6 flex items-center gap-1 overflow-x-auto">
          {navigationItems.map((item) => (
            <NavLink
              key={item.title}
              to={item.url}
              end
              className={({ isActive }) =>
                `px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap border-b-2 ${
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/50"
                }`
              }
            >
              {item.title}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
