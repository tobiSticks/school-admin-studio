import { useNavigate } from "react-router-dom";
import { Users, GraduationCap, TrendingUp, AlertCircle, UserCheck, UserX, ArrowRight, Clock, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Layout from "../components/Layout";
import { useStudentInfo } from "../contexts/StudentInfoContext";

const Dashboard = () => {
  const { stats, filteredStudents, auditLogs, setFilters } = useStudentInfo();
  const navigate = useNavigate();
  const recentLogs = auditLogs.slice(0, 6);
  const recentStudents = filteredStudents.slice(0, 5);

  const goToStudentsWithFilter = (status: string) => {
    setFilters(prev => ({ ...prev, status: status as any }));
    navigate('/admin/student-info/list');
  };

  return (
    <Layout>
      <div>
        <h1 className="text-3xl font-bold">Student Information Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of all student data and recent activity</p>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="cursor-pointer hover:shadow-lg transition-all group" onClick={() => goToStudentsWithFilter('all')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                <p className="text-3xl font-bold mt-2">{stats.total}</p>
              </div>
              <div className="p-3 rounded-full bg-secondary text-primary">
                <Users className="h-6 w-6" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2 group-hover:text-primary transition-colors flex items-center gap-1">View all <ArrowRight className="h-3 w-3" /></p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-lg transition-all group" onClick={() => goToStudentsWithFilter('active')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Students</p>
                <p className="text-3xl font-bold mt-2">{stats.active}</p>
              </div>
              <div className="p-3 rounded-full bg-secondary text-emerald-600">
                <UserCheck className="h-6 w-6" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2 group-hover:text-primary transition-colors flex items-center gap-1">View active <ArrowRight className="h-3 w-3" /></p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-lg transition-all group" onClick={() => navigate('/admin/student-info/list')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg. Attendance</p>
                <p className="text-3xl font-bold mt-2">{stats.averageAttendance}%</p>
              </div>
              <div className="p-3 rounded-full bg-secondary text-emerald-600">
                <TrendingUp className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-lg transition-all group" onClick={() => goToStudentsWithFilter('suspended')}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Suspended</p>
                <p className="text-3xl font-bold mt-2">{stats.suspended}</p>
              </div>
              <div className="p-3 rounded-full bg-secondary text-amber-600">
                <AlertCircle className="h-6 w-6" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2 group-hover:text-primary transition-colors flex items-center gap-1">View suspended <ArrowRight className="h-3 w-3" /></p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="cursor-pointer hover:shadow-lg transition-all" onClick={() => goToStudentsWithFilter('graduated')}>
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
        <Card className="cursor-pointer hover:shadow-lg transition-all" onClick={() => navigate('/admin/student-info/classes')}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10"><GraduationCap className="h-5 w-5 text-primary" /></div>
              <div>
                <p className="text-xs text-muted-foreground">View Classes</p>
                <p className="text-sm font-medium text-primary flex items-center gap-1">Class Info <ArrowRight className="h-3 w-3" /></p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-lg transition-all" onClick={() => navigate('/admin/student-info/logs')}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10"><Clock className="h-5 w-5 text-primary" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Audit Logs</p>
                <p className="text-sm font-medium text-primary flex items-center gap-1">View All <ArrowRight className="h-3 w-3" /></p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Students</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/student-info/list')}>
              View All <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentStudents.map(student => (
                <div key={student.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{student.lastName} {student.firstName}</p>
                      <p className="text-xs text-muted-foreground">{student.className} • {student.studentId}</p>
                    </div>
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
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Activity</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/student-info/logs')}>
              View All <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </CardHeader>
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
