import { Activity, Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ActivityStatsCards } from "./activity-monitoring/ActivityStatsCards";
import { ActivityFiltersBar } from "./activity-monitoring/ActivityFiltersBar";
import { ActivityLogTable } from "./activity-monitoring/ActivityLogTable";
import { LiveActivityFeed } from "./activity-monitoring/LiveActivityFeed";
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
    <div className="space-y-6 p-4 md:p-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10">
            <Activity className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">User Activity Monitoring</h1>
            <p className="text-sm text-muted-foreground">
              Track and audit all user activities across every portal in real-time
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchLogs} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportToCSV} disabled={logs.length === 0}>
            <Download className="h-4 w-4 mr-1.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Stats */}
      <ActivityStatsCards logs={logs} totalCount={totalCount} />

      {/* Tabs */}
      <Tabs defaultValue="logs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="logs">Activity Logs</TabsTrigger>
          <TabsTrigger value="live">Live Feed</TabsTrigger>
        </TabsList>

        <TabsContent value="logs" className="space-y-4">
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Filters</CardTitle>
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

        <TabsContent value="live">
          <LiveActivityFeed />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserActivityMonitoring;
