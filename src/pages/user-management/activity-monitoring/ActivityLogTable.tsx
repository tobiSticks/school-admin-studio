import { format } from "date-fns";
import { ChevronLeft, ChevronRight, User, Globe, Monitor } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ActivityLog, CATEGORY_LABELS } from "./types";

interface Props {
  logs: ActivityLog[];
  loading: boolean;
  totalCount: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

const categoryColors: Record<string, string> = {
  navigation: "bg-blue-100 text-blue-800",
  user_management: "bg-purple-100 text-purple-800",
  communication: "bg-green-100 text-green-800",
  academic: "bg-yellow-100 text-yellow-800",
  finance: "bg-orange-100 text-orange-800",
  settings: "bg-gray-100 text-gray-800",
  notification: "bg-red-100 text-red-800",
  analytics: "bg-indigo-100 text-indigo-800",
  general: "bg-slate-100 text-slate-800",
};

const portalColors: Record<string, string> = {
  Parent: "bg-pink-100 text-pink-800",
  Student: "bg-cyan-100 text-cyan-800",
  Teacher: "bg-emerald-100 text-emerald-800",
  Principal: "bg-violet-100 text-violet-800",
  "Vice Principal": "bg-fuchsia-100 text-fuchsia-800",
  Bursar: "bg-amber-100 text-amber-800",
  Accountant: "bg-lime-100 text-lime-800",
  "Admin Dashboard": "bg-blue-100 text-blue-800",
  "Super Admin": "bg-red-100 text-red-800",
};

export const ActivityLogTable = ({ logs, loading, totalCount, page, pageSize, onPageChange }: Props) => {
  const totalPages = Math.ceil(totalCount / pageSize);

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <Monitor className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-lg font-medium">No activity logs found</p>
        <p className="text-sm mt-1">Activities will appear here as users interact with the system.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="whitespace-nowrap">Date & Time</TableHead>
              <TableHead className="whitespace-nowrap">User</TableHead>
              <TableHead className="whitespace-nowrap">Role</TableHead>
              <TableHead className="whitespace-nowrap">Portal</TableHead>
              <TableHead className="whitespace-nowrap">Category</TableHead>
              <TableHead className="min-w-[200px]">Action</TableHead>
              <TableHead className="whitespace-nowrap">Page</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id} className="hover:bg-muted/30">
                <TableCell className="whitespace-nowrap text-xs">
                  <div className="font-medium text-foreground">
                    {format(new Date(log.performed_at), "MMM dd, yyyy")}
                  </div>
                  <div className="text-muted-foreground">
                    {format(new Date(log.performed_at), "hh:mm:ss a")}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <span className="font-medium text-sm text-foreground truncate max-w-[150px]">
                      {log.user_name}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-xs text-muted-foreground capitalize">
                    {log.user_role?.replace("_", " ") || "—"}
                  </span>
                </TableCell>
                <TableCell>
                  {log.portal && (
                    <Badge variant="outline" className={`text-xs ${portalColors[log.portal] || "bg-muted text-muted-foreground"}`}>
                      {log.portal}
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  <Badge className={`text-xs font-normal ${categoryColors[log.action_category] || categoryColors.general}`}>
                    {CATEGORY_LABELS[log.action_category] || log.action_category}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-foreground max-w-[300px] truncate">
                  {log.action}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground max-w-[180px] truncate">
                  {log.page_url || "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-1">
        <p className="text-sm text-muted-foreground">
          Showing {page * pageSize + 1}–{Math.min((page + 1) * pageSize, totalCount)} of{" "}
          {totalCount.toLocaleString()} activities
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page + 1} of {totalPages || 1}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages - 1}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
