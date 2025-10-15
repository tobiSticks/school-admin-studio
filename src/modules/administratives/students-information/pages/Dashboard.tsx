import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import { Users, GraduationCap, TrendingUp, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockStudents, mockClasses, mockLogs } from "../lib/mockData";

const Dashboard = () => {
  const totalStudents = mockStudents.length;
  const totalClasses = mockClasses.length;
  const averageAttendance = Math.round(
    mockStudents.reduce((sum, student) => sum + student.attendance, 0) / mockStudents.length
  );
  const recentLogs = mockLogs.slice(0, 5);

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Welcome to the Student Information System
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Students"
            value={totalStudents}
            icon={Users}
            variant="info"
          />
          <StatCard
            title="Total Classes"
            value={totalClasses}
            icon={GraduationCap}
            variant="default"
          />
          <StatCard
            title="Average Attendance"
            value={`${averageAttendance}%`}
            icon={TrendingUp}
            variant="success"
          />
          <StatCard
            title="Pending Actions"
            value={2}
            icon={AlertCircle}
            variant="warning"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Students</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockStudents.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                  >
                    <div>
                      <p className="font-semibold">{student.fullName}</p>
                      <p className="text-sm text-muted-foreground">
                        {student.class} • {student.id}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">Attendance</p>
                      <p className="text-lg font-bold text-success">{student.attendance}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentLogs.map((log) => (
                  <div key={log.id} className="border-l-2 border-primary pl-4 py-2">
                    <p className="font-medium text-sm">{log.action}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {log.staffName} • {log.timestamp}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
