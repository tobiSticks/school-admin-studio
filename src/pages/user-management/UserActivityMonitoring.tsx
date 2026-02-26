import { Activity, Download, RefreshCw, LayoutDashboard, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ActivityStatsCards } from "./activity-monitoring/ActivityStatsCards";
import { ActivityFiltersBar } from "./activity-monitoring/ActivityFiltersBar";
import { ActivityLogTable } from "./activity-monitoring/ActivityLogTable";
import { LiveActivityFeed } from "./activity-monitoring/LiveActivityFeed";
import { OnlineUsersPanel } from "./activity-monitoring/OnlineUsersPanel";
import { useActivityMonitoring } from "./activity-monitoring/useActivityMonitoring";

const UserActivityMonitoring = () => {
  const {
    logs,
    loading,
    totalCount,
    page,
    pageSize,
    setPage,
    filters,
    setFilters,
    fetchLogs,
    exportToCSV,
  } = useActivityMonitoring();

  return (
    <div className="space-y-4 p-4 md:p-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10">
            <Activity className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Activity Monitor</h1>
            <p className="text-sm text-muted-foreground">
              Real-time user activity across all portals
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportToCSV} disabled={logs.length === 0}>
            <Download className="h-4 w-4 mr-1.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Real-time Stats */}
      <ActivityStatsCards />

      {/* Main Content */}
      <Tabs defaultValue="dashboard" className="space-y-4">
        <TabsList>
          <TabsTrigger value="dashboard" className="gap-1.5">
            <LayoutDashboard className="h-3.5 w-3.5" />
            Live Dashboard
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-1.5">
            <Table2 className="h-3.5 w-3.5" />
            Search & Filter
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4" style={{ minHeight: "600px" }}>
            {/* Live Feed - takes 3/4 width */}
            <div className="lg:col-span-3">
              <LiveActivityFeed maxItems={100} />
            </div>
            {/* Online Users Sidebar */}
            <div className="lg:col-span-1">
              <OnlineUsersPanel />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          <Card className="border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Filters</CardTitle>
                <Button variant="outline" size="sm" onClick={fetchLogs} disabled={loading}>
                  <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ActivityFiltersBar filters={filters} onFilterChange={setFilters} />
            </CardContent>
          </Card>

          <ActivityLogTable
            logs={logs}
            loading={loading}
            totalCount={totalCount}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserActivityMonitoring;
