import { useState } from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { MinistryPortalProvider } from "../contexts/MinistryPortalContext";
import MinistryPortalDashboard from "./Index";

export function MinistryPortalWithSidebar() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <PortalLayout activeTab={activeTab} onTabChange={setActiveTab} portalType="ministry">
      <MinistryPortalProvider>
        <MinistryPortalDashboard externalActiveTab={activeTab} onTabChange={setActiveTab} />
      </MinistryPortalProvider>
    </PortalLayout>
  );
}
