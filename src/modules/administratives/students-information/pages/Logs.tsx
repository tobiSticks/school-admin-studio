import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock, User, FileText, Search, Shield, Heart, CreditCard, Eye } from "lucide-react";
import Layout from "../components/Layout";
import { useStudentInfo } from "../contexts/StudentInfoContext";
import type { AuditLogEntry } from "../types/student-info";

const categoryIcons: Record<string, any> = {
  profile: User,
  academic: FileText,
  medical: Heart,
  document: FileText,
  status: Shield,
  payment: CreditCard,
  access: Eye,
};

const categoryColors: Record<string, string> = {
  profile: "bg-primary/10 text-primary",
  academic: "bg-emerald-500/10 text-emerald-600",
  medical: "bg-red-500/10 text-red-600",
  document: "bg-amber-500/10 text-amber-600",
  status: "bg-purple-500/10 text-purple-600",
  payment: "bg-blue-500/10 text-blue-600",
  access: "bg-muted text-muted-foreground",
};

const Logs = () => {
  const { auditLogs } = useStudentInfo();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const filtered = auditLogs.filter(log => {
    const matchSearch = !search || log.action.toLowerCase().includes(search.toLowerCase()) || log.staffName.toLowerCase().includes(search.toLowerCase()) || log.details.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === 'all' || log.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  return (
    <Layout>
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Audit Logs</h1>
        <p className="text-muted-foreground mt-1">Track all system activity and staff actions</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search logs..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="profile">Profile</SelectItem>
            <SelectItem value="academic">Academic</SelectItem>
            <SelectItem value="medical">Medical</SelectItem>
            <SelectItem value="document">Document</SelectItem>
            <SelectItem value="status">Status</SelectItem>
            <SelectItem value="payment">Payment</SelectItem>
            <SelectItem value="access">Access</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Activity Log ({filtered.length} entries)</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filtered.map((log, index) => {
              const Icon = categoryIcons[log.category] || FileText;
              return (
                <div key={log.id} className={`p-4 rounded-lg ${index % 2 === 0 ? 'bg-secondary/50' : 'bg-secondary'}`}>
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-full mt-0.5 ${categoryColors[log.category] || 'bg-muted'}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-sm">{log.action}</p>
                        <Badge variant="outline" className="text-[10px]">{log.category}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">{log.details}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1"><User className="h-3 w-3" />{log.staffName} ({log.staffRole})</div>
                        <div className="flex items-center gap-1"><Clock className="h-3 w-3" />{log.timestamp}</div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No logs found</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
    </Layout>
  );
};

export default Logs;
