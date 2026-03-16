import { useState } from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { BursarPortalProvider } from "../contexts/BursarPortalContext";
import BursarPortalDashboard from "./Index";
import StudentBillingPage from "./StudentBillingPage";
import InvoicesReceiptsPage from "./InvoicesReceiptsPage";
import PaymentsPage from "./PaymentsPage";
import StudentLedgerPage from "./StudentLedgerPage";
import ExpensesAndBudgetPage from "./ExpensesAndBudgetPage";
import ReportsPage from "./ReportsPage";
import DiscountsPage from "./DiscountsPage";
import AuditTrailPage from "./AuditTrailPage";
import { PortalChatTab } from "@/modules/user-portals/shared/components/PortalChatTab";

export function BursarPortalWithSidebar() {
  const [activeTab, setActiveTab] = useState("overview");

  const renderContent = () => {
    switch (activeTab) {
      case "billing":
        return <StudentBillingPage />;
      case "invoices":
        return <InvoicesReceiptsPage />;
      case "payments":
        return <PaymentsPage />;
      case "ledger":
        return <StudentLedgerPage />;
      case "expenses":
        return <ExpensesAndBudgetPage onNavigate={setActiveTab} />;
      case "reports":
        return <ReportsPage />;
      case "discounts":
        return <DiscountsPage />;
      case "messages":
        return <PortalChatTab />;
      case "audit":
        return <AuditTrailPage />;
      case "overview":
      default:
        return <BursarPortalDashboard />;
    }
  };

  return (
    <PortalLayout activeTab={activeTab} onTabChange={setActiveTab} portalType="bursar">
      <BursarPortalProvider>
        <div className="p-6 max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </BursarPortalProvider>
    </PortalLayout>
  );
}
