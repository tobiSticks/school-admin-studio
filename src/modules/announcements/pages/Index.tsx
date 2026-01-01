import { useState, useMemo } from "react";
import { Dashboard } from "../components/Dashboard";
import { ScrollingAnnouncementBar } from "../components/ScrollingAnnouncementBar";
import { AnnouncementForm } from "../components/AnnouncementForm";
import { AnnouncementCard } from "../components/AnnouncementCard";
import { AnnouncementFilters } from "../components/AnnouncementFilters";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, CheckCircle, Clock, TrendingUp, Users } from "lucide-react";
import { toast } from "sonner";

interface Announcement {
  id: string;
  title: string;
  content: string;
  category: string;
  priority: string;
  status: string;
  createdBy: string;
  createdAt: string;
  scheduledDate: string;
  scheduledEndDate: string | null;
  targetAudience: string[];
  views?: number;
}

const Index = () => {
  const [currentSection, setCurrentSection] = useState("announcements");
  const [userRole] = useState<"admin" | "staff" | "student" | "parent">("admin");
  const [userName] = useState("Admin User");
  
  const [announcements, setAnnouncements] = useState<Announcement[]>([
    {
      id: "1",
      title: "Mid-Term Examination Timetable Released",
      content: "The mid-term examination timetable for all classes has been published. Students are advised to check the noticeboard and prepare accordingly. Exams will commence on November 1st, 2025.",
      category: "exams",
      priority: "high",
      status: "approved",
      createdBy: "admin",
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      scheduledDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      scheduledEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      targetAudience: ["students", "parents"],
      views: 245,
    },
    {
      id: "2",
      title: "Parent-Teacher Conference Scheduled",
      content: "A parent-teacher conference has been scheduled for October 30th, 2025. All parents are encouraged to attend to discuss their children's academic progress.",
      category: "events",
      priority: "normal",
      status: "approved",
      createdBy: "staff",
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      scheduledDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      scheduledEndDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      targetAudience: ["parents", "staff"],
      views: 189,
    },
    {
      id: "3",
      title: "New Sports Equipment Arrival",
      content: "New sports equipment has arrived and will be available for use starting next week. Students participating in extracurricular activities are encouraged to utilize these facilities.",
      category: "general",
      priority: "low",
      status: "pending",
      createdBy: "staff",
      createdAt: new Date().toISOString(),
      scheduledDate: new Date().toISOString(),
      scheduledEndDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      targetAudience: ["students"],
      views: 67,
    },
  ]);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("all");

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter(announcement => {
      const matchesSearch = 
        announcement.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        announcement.content.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = categoryFilter === "all" || announcement.category === categoryFilter;
      const matchesStatus = statusFilter === "all" || announcement.status === statusFilter;
      const matchesPriority = priorityFilter === "all" || announcement.priority === priorityFilter;
      const matchesTab = activeTab === "all" || announcement.status === activeTab;

      return matchesSearch && matchesCategory && matchesStatus && matchesPriority && matchesTab;
    });
  }, [announcements, searchQuery, categoryFilter, statusFilter, priorityFilter, activeTab]);

  // Get all active announcements (approved and within date range)
  const activeAnnouncements = useMemo(() => {
    const now = new Date();
    return announcements.filter(a => {
      if (a.status !== "approved") return false;
      
      const startDate = new Date(a.scheduledDate);
      const endDate = a.scheduledEndDate ? new Date(a.scheduledEndDate) : null;
      
      // Check if announcement is currently active
      if (now < startDate) return false;
      if (endDate && now > endDate) return false;
      
      return true;
    });
  }, [announcements]);

  const handleCreateAnnouncement = (newAnnouncement: Announcement) => {
    setAnnouncements(prev => [newAnnouncement, ...prev]);
  };

  const handleViewAnnouncement = (id: string) => {
    setAnnouncements(prev =>
      prev.map(a => a.id === id ? { ...a, views: (a.views || 0) + 1 } : a)
    );
    toast.info("Announcement details opened");
  };

  const handleApproveAnnouncement = (id: string) => {
    setAnnouncements(prev =>
      prev.map(a => a.id === id ? { ...a, status: "approved" } : a)
    );
    toast.success("Announcement approved and published!");
  };

  const handleRejectAnnouncement = (id: string) => {
    setAnnouncements(prev =>
      prev.map(a => a.id === id ? { ...a, status: "rejected" } : a)
    );
    toast.error("Announcement rejected");
  };

  const stats = {
    total: announcements.length,
    approved: announcements.filter(a => a.status === "approved").length,
    pending: announcements.filter(a => a.status === "pending").length,
    totalViews: announcements.reduce((sum, a) => sum + (a.views || 0), 0),
  };

  const canEdit = userRole === "admin" || userRole === "staff";
  const showActions = userRole === "admin";

  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/30 to-background">
      <Dashboard
        userRole={userRole}
        userName={userName}
        onNavigate={setCurrentSection}
        currentSection={currentSection}
      />
      
      <ScrollingAnnouncementBar 
        canEdit={canEdit} 
        announcements={activeAnnouncements}
      />

      <main className="container mx-auto px-4 py-8 space-y-8">
        {currentSection === "announcements" && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="shadow-[var(--shadow-card)]">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Announcements
                  </CardTitle>
                  <Bell className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.total}</div>
                </CardContent>
              </Card>

              <Card className="shadow-[var(--shadow-card)]">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Approved
                  </CardTitle>
                  <CheckCircle className="h-4 w-4 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.approved}</div>
                </CardContent>
              </Card>

              <Card className="shadow-[var(--shadow-card)]">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Pending Approval
                  </CardTitle>
                  <Clock className="h-4 w-4 text-warning" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.pending}</div>
                </CardContent>
              </Card>

              <Card className="shadow-[var(--shadow-card)]">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Views
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalViews}</div>
                </CardContent>
              </Card>
            </div>

            {/* Create Announcement Form - Only for Admin and Staff */}
            {canEdit && (
              <AnnouncementForm
                onSubmit={handleCreateAnnouncement}
                userRole={userRole as "admin" | "staff"}
              />
            )}

            {/* Announcements List */}
            <Card className="shadow-[var(--shadow-card)]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Announcements Feed
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <AnnouncementFilters
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  categoryFilter={categoryFilter}
                  onCategoryChange={setCategoryFilter}
                  statusFilter={statusFilter}
                  onStatusChange={setStatusFilter}
                  priorityFilter={priorityFilter}
                  onPriorityChange={setPriorityFilter}
                  resultCount={filteredAnnouncements.length}
                />

                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="approved">Approved</TabsTrigger>
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                    <TabsTrigger value="rejected">Rejected</TabsTrigger>
                  </TabsList>

                  <TabsContent value={activeTab} className="space-y-4 mt-6">
                    {filteredAnnouncements.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground">
                        <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No announcements found matching your filters.</p>
                      </div>
                    ) : (
                      filteredAnnouncements.map(announcement => (
                        <AnnouncementCard
                          key={announcement.id}
                          announcement={announcement}
                          onView={handleViewAnnouncement}
                          onApprove={handleApproveAnnouncement}
                          onReject={handleRejectAnnouncement}
                          showActions={showActions}
                        />
                      ))
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </>
        )}

        {currentSection === "home" && (
          <div className="text-center py-12">
            <h2 className="text-3xl font-bold mb-4">Welcome to School Management System</h2>
            <p className="text-muted-foreground">Select a section from the navigation above to get started.</p>
          </div>
        )}

        {(currentSection === "users" || currentSection === "analytics") && (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4 capitalize">{currentSection}</h2>
            <p className="text-muted-foreground">This section is under development.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
