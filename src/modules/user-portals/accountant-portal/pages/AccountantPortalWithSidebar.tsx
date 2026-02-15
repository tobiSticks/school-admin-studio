import { useState } from "react";
import { ScrollingAnnouncementBar } from "@/modules/announcements/components/ScrollingAnnouncementBar";
import { HolidayAlertBar } from "@/modules/announcements/components/HolidayAlertBar";
import { AccountantPortalProvider } from "../contexts/AccountantPortalContext";
import AccountantPortalDashboard from "./Index";
import GeneralLedgerPage from "./GeneralLedgerPage";
import IncomeExpensePage from "./IncomeExpensePage";
import BankCashPage from "./BankCashPage";
import FinancialReportsPage from "./FinancialReportsPage";
import BudgetManagementPage from "./BudgetManagementPage";
import PayrollOverviewPage from "./PayrollOverviewPage";
import AssetLiabilityPage from "./AssetLiabilityPage";
import AuditTrailPage from "./AuditTrailPage";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  BookOpen,
  DollarSign,
  Landmark,
  FileText,
  PieChart,
  Users,
  Package,
  Shield,
} from "lucide-react";

const accountantTabs = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard },
  { id: "general-ledger", label: "General Ledger", icon: BookOpen },
  { id: "income-expense", label: "Income & Expense", icon: DollarSign },
  { id: "bank-cash", label: "Bank & Cash", icon: Landmark },
  { id: "reports", label: "Financial Reports", icon: FileText },
  { id: "budget", label: "Budget Management", icon: PieChart },
  { id: "payroll", label: "Payroll Overview", icon: Users },
  { id: "assets", label: "Assets & Liabilities", icon: Package },
  { id: "audit", label: "Audit Trail", icon: Shield },
];

export function AccountantPortalWithSidebar() {
  const [activeTab, setActiveTab] = useState("overview");

  const renderContent = () => {
    switch (activeTab) {
      case "general-ledger":
        return <GeneralLedgerPage />;
      case "income-expense":
        return <IncomeExpensePage />;
      case "bank-cash":
        return <BankCashPage />;
      case "reports":
        return <FinancialReportsPage />;
      case "budget":
        return <BudgetManagementPage />;
      case "payroll":
        return <PayrollOverviewPage />;
      case "assets":
        return <AssetLiabilityPage />;
      case "audit":
        return <AuditTrailPage />;
      case "overview":
      default:
        return <AccountantPortalDashboard />;
    }
  };

  return (
    <AccountantPortalProvider>
      <div className="w-full min-h-screen bg-background">
        {/* Luxury Top Navigation Bar */}
        <div className="sticky top-0 z-40 border-b border-border/50 bg-card/80 backdrop-blur-xl shadow-[0_1px_3px_hsl(var(--foreground)/0.04),0_4px_12px_hsl(var(--foreground)/0.03)]">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center gap-1 px-3 sm:px-5 py-2 sm:py-2.5">
              {accountantTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "group relative flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap transition-all duration-300 ease-out",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-[0_2px_8px_hsl(var(--primary)/0.35)] scale-[1.02]"
                        : "text-muted-foreground hover:bg-muted/80 hover:text-foreground hover:shadow-sm"
                    )}
                  >
                    <Icon className={cn(
                      "h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-transform duration-300",
                      isActive ? "" : "group-hover:scale-110"
                    )} />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.label.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Holiday Alert Bar */}
        <HolidayAlertBar />

        {/* Announcement Bar */}
        <ScrollingAnnouncementBar
          canEdit={false}
          announcements={[
            { id: "1", title: "School Notice", content: "Welcome back! New term begins with exciting activities planned for all students.", category: "general", status: "active" },
            { id: "2", title: "Upcoming Event", content: "Annual Inter-House Sports Competition scheduled for next week. All students are encouraged to participate.", category: "events", status: "active" },
            { id: "3", title: "Important Update", content: "Parent-Teacher meeting scheduled for this Friday. Please check your portal for details.", category: "academic", status: "active" },
          ]}
        />

        {/* Main Content */}
        <div className="p-3 sm:p-5 md:p-8 max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </div>
    </AccountantPortalProvider>
  );
}
