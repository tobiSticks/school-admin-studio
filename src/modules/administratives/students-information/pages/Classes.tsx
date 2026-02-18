import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, TrendingUp, GraduationCap } from "lucide-react";
import Layout from "../components/Layout";
import { useStudentInfo } from "../contexts/StudentInfoContext";

const Classes = () => {
  const { classes } = useStudentInfo();

  return (
    <Layout>
      <div>
        <h1 className="text-3xl font-bold">Class Information</h1>
        <p className="text-muted-foreground mt-1">View class-level statistics and performance</p>
      </div>

      <div className="grid gap-4">
        {classes.map(c => (
          <Card key={c.id} className="transition-all hover:shadow-lg">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Class {c.className}</CardTitle>
                <Badge variant="outline">{c.department}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">Class Teacher: {c.classTeacher}</p>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary">
                  <div className="p-2 rounded-full bg-primary/10"><Users className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="text-xs text-muted-foreground">Students</p>
                    <p className="text-xl font-bold">{c.totalStudents}</p>
                    <p className="text-xs text-muted-foreground">M: {c.maleCount} / F: {c.femaleCount}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary">
                  <div className="p-2 rounded-full bg-primary/10"><TrendingUp className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="text-xs text-muted-foreground">Attendance</p>
                    <p className="text-xl font-bold">{c.averageAttendance}%</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary">
                  <div className="p-2 rounded-full bg-primary/10"><GraduationCap className="h-5 w-5 text-primary" /></div>
                  <div>
                    <p className="text-xs text-muted-foreground">Avg Score</p>
                    <p className="text-xl font-bold">{c.averageScore}%</p>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium">Overall Performance</span>
                  <span className="text-xs font-medium">{c.averageScore}%</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${c.averageScore}%` }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </Layout>
  );
};

export default Classes;
