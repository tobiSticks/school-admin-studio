import Layout from "../components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockClasses } from "../lib/mockData";
import { Users, TrendingUp, DollarSign, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const Classes = () => {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold">Class Information</h1>
          <p className="text-muted-foreground mt-2">
            View bulk information for entire classes
          </p>
        </div>

        <div className="grid gap-6">
          {mockClasses.map((classData) => (
            <Card key={classData.className} className="transition-all hover:shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl">Class {classData.className}</CardTitle>
                  <Badge variant="outline" className="text-primary border-primary">
                    Active
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  <div className="flex items-start gap-4 p-4 rounded-lg bg-secondary">
                    <div className="p-3 rounded-full bg-info/10">
                      <Users className="h-6 w-6 text-info" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                      <p className="text-2xl font-bold mt-1">{classData.totalStudents}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-4 rounded-lg bg-secondary">
                    <div className="p-3 rounded-full bg-success/10">
                      <Award className="h-6 w-6 text-success" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Average Grade</p>
                      <p className="text-2xl font-bold mt-1 text-success">
                        {classData.averageGrade}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-4 rounded-lg bg-secondary">
                    <div className="p-3 rounded-full bg-warning/10">
                      <TrendingUp className="h-6 w-6 text-warning" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Attendance Rate</p>
                      <p className="text-2xl font-bold mt-1">{classData.attendanceRate}%</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-4 rounded-lg bg-secondary">
                    <div className="p-3 rounded-full bg-primary/10">
                      <DollarSign className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Payment Status</p>
                      <p className="text-sm font-bold mt-1">{classData.paymentStatus}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Overall Class Performance</span>
                    <span className="text-sm font-medium">{classData.attendanceRate}%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-3">
                    <div
                      className="bg-primary h-3 rounded-full transition-all"
                      style={{ width: `${classData.attendanceRate}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Classes;
