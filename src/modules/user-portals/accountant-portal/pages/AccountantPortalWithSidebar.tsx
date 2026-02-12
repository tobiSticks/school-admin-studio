import { useState } from "react";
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
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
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
      <div className="w-full min-h-screen">
        {/* Top Navigation Bar */}
        <div className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-sm shadow-sm">
          <ScrollArea className="w-full">
            <div className="flex items-center gap-0.5 sm:gap-1 px-2 sm:px-4 py-1.5 sm:py-2">
              {accountantTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.label.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        {/* Main Content */}
        <div className="p-3 sm:p-4 md:p-6 max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </div>
    </AccountantPortalProvider>
  );
}
