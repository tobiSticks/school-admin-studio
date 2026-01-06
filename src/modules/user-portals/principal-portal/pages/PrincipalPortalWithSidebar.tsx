import { useState } from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { PrincipalPortalProvider } from "../contexts/PrincipalPortalContext";
import PrincipalPortalDashboard from "./Index";

export function PrincipalPortalWithSidebar() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <PortalLayout activeTab={activeTab} onTabChange={setActiveTab} portalType="principal">
      <PrincipalPortalProvider>
        <PrincipalPortalDashboard externalActiveTab={activeTab} onTabChange={setActiveTab} />
      </PrincipalPortalProvider>
    </PortalLayout>
  );
}
