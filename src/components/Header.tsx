import { SidebarTrigger } from "@/components/ui/sidebar";
import { GraduationCap, Shield } from "lucide-react";
import { NetworkStrengthIndicator } from "./NetworkStrengthIndicator";
import { Link } from "react-router-dom";
export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      <div className="flex h-16 items-center justify-between px-4 gap-4">
        <div className="flex items-center gap-4">
          <SidebarTrigger className="-ml-1" />
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent whitespace-nowrap">
              iSOS School Management
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link 
            to="/super-admin/login" 
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            <Shield className="h-3.5 w-3.5" />
            Super Admin
          </Link>
          <NetworkStrengthIndicator size="sm" />
        </div>
      </div>
      <div className="bg-primary text-primary-foreground overflow-hidden">
        <div className="news-ticker whitespace-nowrap py-2 px-4 text-sm font-medium">
          🎉 Breaking News: iSOS School Management Software Update Released! Stay tuned for new features and improvements.
        </div>
      </div>
    </header>
  );
}
