import { useState } from "react";
import { PortalLayout } from "@/components/PortalLayout";
import { TeacherPortalProvider } from "../contexts/TeacherPortalContext";
import TeacherPortalDashboard from "./Index";

export function TeacherPortalWithSidebar() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <PortalLayout activeTab={activeTab} onTabChange={setActiveTab} portalType="teacher">
      <TeacherPortalProvider>
        <TeacherPortalDashboard activeTab={activeTab} onTabChange={setActiveTab} />
      </TeacherPortalProvider>
    </PortalLayout>
  );
}
