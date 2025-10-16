import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Activity, MessageSquare, Building2 } from "lucide-react";
import StaffDirectory from "../components/StaffDirectory";
import ActivityLog from "../components/ActivityLog";
import ChatHistory from "../components/ChatHistory";
import DepartmentView from "../components/DepartmentView";

const Index = () => {
  const [activeTab, setActiveTab] = useState("directory");

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-foreground">Staff Management System</h1>
          <p className="text-muted-foreground mt-1">
            Comprehensive staff tracking and monitoring
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 h-auto gap-2">
            <TabsTrigger value="directory" className="flex items-center gap-2 py-3">
              <Users className="h-4 w-4" />
              <span>Staff Directory</span>
            </TabsTrigger>
            <TabsTrigger value="activity" className="flex items-center gap-2 py-3">
              <Activity className="h-4 w-4" />
              <span>Activity Log</span>
            </TabsTrigger>
            <TabsTrigger value="chat" className="flex items-center gap-2 py-3">
              <MessageSquare className="h-4 w-4" />
              <span>Chat History</span>
            </TabsTrigger>
            <TabsTrigger value="departments" className="flex items-center gap-2 py-3">
              <Building2 className="h-4 w-4" />
              <span>Departments</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="directory" className="space-y-4">
            <StaffDirectory />
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <ActivityLog />
          </TabsContent>

          <TabsContent value="chat" className="space-y-4">
            <ChatHistory />
          </TabsContent>

          <TabsContent value="departments" className="space-y-4">
            <DepartmentView />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Index;
