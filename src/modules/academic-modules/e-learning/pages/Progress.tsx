// import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock, Award, TrendingUp } from "lucide-react";

const ProgressPage = () => {
  const coursesProgress = [
    { id: 1, name: "Web Development Fundamentals", progress: 75, completedLessons: 15, totalLessons: 20, hoursSpent: 12 },
    { id: 2, name: "Advanced JavaScript", progress: 45, completedLessons: 9, totalLessons: 20, hoursSpent: 8 },
    { id: 3, name: "React Mastery", progress: 30, completedLessons: 6, totalLessons: 20, hoursSpent: 5 },
  ];

  const stats = [
    { label: "Courses Enrolled", value: "12", icon: BookOpen },
    { label: "Hours Learned", value: "156", icon: Clock },
    { label: "Certificates Earned", value: "3", icon: Award },
    { label: "Average Score", value: "87%", icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* <Header /> */}
      <main className="container py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">My Progress</h1>
            <p className="text-muted-foreground">Track your learning journey and achievements</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <Card key={stat.label}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
                  <stat.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Course Progress</CardTitle>
              <CardDescription>Your progress in enrolled courses</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {coursesProgress.map((course) => (
                <div key={course.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <h3 className="font-semibold">{course.name}</h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{course.completedLessons}/{course.totalLessons} lessons</span>
                        <span>•</span>
                        <span>{course.hoursSpent} hours</span>
                      </div>
                    </div>
                    <Badge variant={course.progress === 100 ? "default" : "secondary"}>
                      {course.progress}%
                    </Badge>
                  </div>
                  <Progress value={course.progress} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default ProgressPage;
