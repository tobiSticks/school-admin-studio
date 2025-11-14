// import {Header} from "@/components/Header";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, Users, BookOpen, Award, PlayCircle, CheckCircle2, Circle } from "lucide-react";
import { useParams } from "react-router-dom";

const CourseDetail = () => {
  const { id } = useParams();

  const course = {
    title: "Advanced React Patterns and Best Practices",
    instructor: "Sarah Johnson",
    duration: "8 weeks",
    students: 1234,
    lessons: 24,
    progress: 65,
    thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&h=600&fit=crop",
    category: "Web Development",
    level: "Advanced",
    description: "Master advanced React patterns and learn industry best practices to build scalable, maintainable applications. This comprehensive course covers hooks, context, performance optimization, and modern state management.",
  };

  const modules = [
    {
      id: 1,
      title: "Introduction to Advanced Patterns",
      lessons: [
        { id: 1, title: "Course Overview", duration: "10:30", completed: true },
        { id: 2, title: "Setting Up Your Environment", duration: "15:20", completed: true },
        { id: 3, title: "Review of React Fundamentals", duration: "22:45", completed: true },
      ],
    },
    {
      id: 2,
      title: "Hooks Deep Dive",
      lessons: [
        { id: 4, title: "Understanding useEffect", duration: "28:15", completed: true },
        { id: 5, title: "Custom Hooks Patterns", duration: "35:40", completed: true },
        { id: 6, title: "Advanced Hook Combinations", duration: "30:20", completed: false },
      ],
    },
    {
      id: 3,
      title: "Performance Optimization",
      lessons: [
        { id: 7, title: "React.memo and useMemo", duration: "25:30", completed: false },
        { id: 8, title: "Code Splitting Strategies", duration: "32:15", completed: false },
        { id: 9, title: "Lazy Loading Components", duration: "18:45", completed: false },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* <Header /> */}
      
      <main>
        <div className="relative h-96 bg-gradient-primary">
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 flex items-center">
            <div className="container">
              <Badge className="mb-4 bg-card text-foreground">{course.category}</Badge>
              <h1 className="text-5xl font-bold mb-4 text-primary-foreground">{course.title}</h1>
              <p className="text-xl text-primary-foreground/90 mb-6">by {course.instructor}</p>
              <div className="flex flex-wrap gap-6 text-primary-foreground/90 mb-6">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  <span>{course.lessons} lessons</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  <span>{course.students} students</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  <span>{course.level}</span>
                </div>
              </div>
              <Button size="lg" variant="hero" className="gap-2">
                <PlayCircle className="h-5 w-5" />
                Continue Learning
              </Button>
            </div>
          </div>
        </div>

        <div className="container py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                  <TabsTrigger value="reviews">Reviews</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>About This Course</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground leading-relaxed">{course.description}</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>What You'll Learn</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3">
                        {[
                          "Master advanced React hooks and patterns",
                          "Implement performance optimization techniques",
                          "Build scalable component architectures",
                          "Apply modern state management solutions",
                        ].map((item, index) => (
                          <li key={index} className="flex items-start gap-3">
                            <CheckCircle2 className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                            <span className="text-muted-foreground">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="curriculum" className="space-y-4">
                  {modules.map((module) => (
                    <Card key={module.id}>
                      <CardHeader>
                        <CardTitle className="text-lg">{module.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {module.lessons.map((lesson) => (
                            <div
                              key={lesson.id}
                              className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-3">
                                {lesson.completed ? (
                                  <CheckCircle2 className="h-5 w-5 text-success" />
                                ) : (
                                  <Circle className="h-5 w-5 text-muted-foreground" />
                                )}
                                <div>
                                  <p className="font-medium">{lesson.title}</p>
                                  <p className="text-sm text-muted-foreground">{lesson.duration}</p>
                                </div>
                              </div>
                              <PlayCircle className="h-5 w-5 text-primary" />
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>

                <TabsContent value="reviews">
                  <Card>
                    <CardContent className="pt-6">
                      <p className="text-muted-foreground">Reviews coming soon...</p>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Your Progress</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Overall Progress</span>
                      <span className="font-bold text-lg text-primary">{course.progress}%</span>
                    </div>
                    <Progress value={course.progress} className="h-3" />
                  </div>

                  <div className="space-y-3 pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Completed Lessons</span>
                      <span className="font-semibold">16/24</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Time Invested</span>
                      <span className="font-semibold">12h 30m</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Certificates</span>
                      <Badge variant="secondary">In Progress</Badge>
                    </div>
                  </div>

                  <Button className="w-full mt-6" size="lg">
                    Continue Course
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CourseDetail;
