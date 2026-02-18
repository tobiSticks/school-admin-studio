import { Users, GraduationCap, TrendingUp, AlertCircle, UserCheck, UserX } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import StatCard from "../components/StatCard";
import Layout from "../components/Layout";
import { useStudentInfo } from "../contexts/StudentInfoContext";

const Dashboard = () => {
  const { stats, filteredStudents, auditLogs } = useStudentInfo();
  const recentLogs = auditLogs.slice(0, 6);
  const recentStudents = filteredStudents.slice(0, 5);

  return (
    <Layout>
      <div>
        <h1 className="text-3xl font-bold">Student Information Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of all student data and recent activity</p>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Students" value={stats.total} icon={Users} variant="info" />
        <StatCard title="Active Students" value={stats.active} icon={UserCheck} variant="success" />
        <StatCard title="Avg. Attendance" value={`${stats.averageAttendance}%`} icon={TrendingUp} variant="success" />
        <StatCard title="Suspended" value={stats.suspended} icon={AlertCircle} variant="warning" />
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10"><GraduationCap className="h-5 w-5 text-primary" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Graduated</p>
                <p className="text-xl font-bold">{stats.graduated}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10"><Users className="h-5 w-5 text-primary" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Male / Female</p>
                <p className="text-xl font-bold">{stats.maleCount} / {stats.femaleCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Recent Students</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentStudents.map(student => (
                <div key={student.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
                  <div>
                    <p className="font-semibold text-sm">{student.lastName} {student.firstName}</p>
                    <p className="text-xs text-muted-foreground">{student.className} • {student.studentId}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className={student.attendancePercentage >= 90 ? 'bg-emerald-500/10 text-emerald-600 border-emerald-300' : 'bg-amber-500/10 text-amber-600 border-amber-300'}>
                      {student.attendancePercentage}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Recent Activity</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentLogs.map(log => (
                <div key={log.id} className="border-l-2 border-primary pl-3 py-1.5">
                  <p className="font-medium text-sm">{log.action}</p>
                  <p className="text-xs text-muted-foreground">{log.staffName} • {log.timestamp}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Dashboard;
