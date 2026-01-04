import { useState } from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { ParentPortalProvider } from "../contexts/ParentPortalContext";
import ParentPortalDashboard from "./Index";

export function ParentPortalWithSidebar() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <PortalLayout activeTab={activeTab} onTabChange={setActiveTab}>
      <ParentPortalProvider>
        <ParentPortalDashboard activeTab={activeTab} onTabChange={setActiveTab} />
      </ParentPortalProvider>
    </PortalLayout>
  );
}
