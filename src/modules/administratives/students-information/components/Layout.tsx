import { Link, useLocation } from "react-router-dom";
import { GraduationCap, Users, Search, FileText, LayoutDashboard } from "lucide-react";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();

  const navItems = [
    { path: "/admin/student-info", label: "Dashboard", icon: LayoutDashboard },
    { path: "/admin/student-info/list", label: "Students", icon: Search },
    { path: "/admin/student-info/classes", label: "Classes", icon: Users },
    { path: "/admin/student-info/logs", label: "Audit Logs", icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1 border-b border-border pb-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      {children}
    </div>
  );
};

export default Layout;
