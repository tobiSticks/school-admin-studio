import { useState } from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { StudentPortalProvider } from "../contexts/StudentPortalContext";
import StudentPortalDashboard from "./Index";

export function StudentPortalWithSidebar() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <PortalLayout activeTab={activeTab} onTabChange={setActiveTab} portalType="student">
      <StudentPortalProvider>
        <StudentPortalDashboard activeTab={activeTab} onTabChange={setActiveTab} />
      </StudentPortalProvider>
    </PortalLayout>
  );
}
