import { useState } from "react";
import { PortalLayout } from "@/components/PortalLayout";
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
    <PortalLayout activeTab={activeTab} onTabChange={setActiveTab} portalType="accountant">
      <AccountantPortalProvider>
        <div className="p-6 max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </AccountantPortalProvider>
    </PortalLayout>
  );
}
