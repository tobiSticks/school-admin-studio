import { useState } from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { VicePrincipalPortalProvider } from "../contexts/VicePrincipalPortalContext";
import VicePrincipalPortalDashboard from "./Index";

export function VicePrincipalPortalWithSidebar() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <PortalLayout activeTab={activeTab} onTabChange={setActiveTab} portalType="vice-principal">
      <VicePrincipalPortalProvider>
        <VicePrincipalPortalDashboard externalActiveTab={activeTab} onTabChange={setActiveTab} />
      </VicePrincipalPortalProvider>
    </PortalLayout>
  );
}
