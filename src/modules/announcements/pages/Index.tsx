import { useState, useMemo } from "react";
import { AnnouncementForm } from "../components/AnnouncementForm";
import { AnnouncementCard } from "../components/AnnouncementCard";
import { AnnouncementFilters } from "../components/AnnouncementFilters";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, CheckCircle, Clock, TrendingUp, Users, Megaphone } from "lucide-react";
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
  const [userRole] = useState<"admin" | "staff" | "student" | "parent">("admin");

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
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Megaphone className="h-6 w-6 text-primary" />
          </div>
          Announcements
        </h1>
        <p className="text-muted-foreground mt-1">
          Create, manage, and broadcast announcements to students, parents, and staff.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
            <Bell className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.approved}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Views</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalViews}</div>
          </CardContent>
        </Card>
      </div>

      {/* Announcements Feed */}
      <Card>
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

      {/* Create Announcement Form - Only for Admin and Staff */}
      {canEdit && (
        <AnnouncementForm
          onSubmit={handleCreateAnnouncement}
          userRole={userRole as "admin" | "staff"}
        />
      )}
    </div>
  );
};

export default Index;
