import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "./components/DashboardLayout";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardLayout><Index /></DashboardLayout>} />
          <Route path="/cybersentinel" element={<DashboardLayout><div>CyberSentinel Module</div></DashboardLayout>} />
          <Route path="/analytics" element={<DashboardLayout><div>Analytics Module</div></DashboardLayout>} />
          <Route path="/notifications" element={<DashboardLayout><div>Notifications Module</div></DashboardLayout>} />
          <Route path="/admin/*" element={<DashboardLayout><div>Administrative Module</div></DashboardLayout>} />
          <Route path="/academic/*" element={<DashboardLayout><div>Academic Module</div></DashboardLayout>} />
          <Route path="/finance/*" element={<DashboardLayout><div>Finance Module</div></DashboardLayout>} />
          <Route path="/communication/*" element={<DashboardLayout><div>Communication Module</div></DashboardLayout>} />
          <Route path="/promotion" element={<DashboardLayout><div>Promotion Module</div></DashboardLayout>} />
          <Route path="/cbt" element={<DashboardLayout><div>CBT Module</div></DashboardLayout>} />
          <Route path="/logo-manager" element={<DashboardLayout><div>School Logo Manager</div></DashboardLayout>} />
          <Route path="/google-classroom" element={<DashboardLayout><div>Google Classroom Integration</div></DashboardLayout>} />
          <Route path="/multi-schools" element={<DashboardLayout><div>Multi-Schools Management</div></DashboardLayout>} />
          <Route path="/multi-roles" element={<DashboardLayout><div>Multi-Roles Management</div></DashboardLayout>} />
          <Route path="/cctv-monitoring" element={<DashboardLayout><div>CCTV Monitoring</div></DashboardLayout>} />
          <Route path="/video-conference" element={<DashboardLayout><div>Video Conference</div></DashboardLayout>} />
          <Route path="/payment-gateways" element={<DashboardLayout><div>Payment Gateways</div></DashboardLayout>} />
          <Route path="/holiday-alert" element={<DashboardLayout><div>Holiday Alert</div></DashboardLayout>} />
          <Route path="/announcement" element={<DashboardLayout><div>Announcement</div></DashboardLayout>} />
          <Route path="/customize" element={<DashboardLayout><div>Customize</div></DashboardLayout>} />
          <Route path="/settings" element={<DashboardLayout><div>Settings</div></DashboardLayout>} />
          <Route path="/backups" element={<DashboardLayout><div>Backups</div></DashboardLayout>} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
