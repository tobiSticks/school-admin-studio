// import {Header} from "@/components/Header";
import CourseCard from "../components/CourseCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter } from "lucide-react";

const Courses = () => {
  const allCourses = [
    {
      id: "1",
      title: "Advanced React Patterns and Best Practices",
      instructor: "Sarah Johnson",
      duration: "8 weeks",
      students: 1234,
      lessons: 24,
      thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=400&fit=crop",
      category: "Web Development",
      level: "Advanced" as const,
    },
    {
      id: "2",
      title: "UI/UX Design Fundamentals",
      instructor: "Mike Chen",
      duration: "6 weeks",
      students: 2341,
      lessons: 18,
      thumbnail: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=400&fit=crop",
      category: "Design",
      level: "Beginner" as const,
    },
    {
      id: "3",
      title: "Data Science with Python",
      instructor: "Dr. Emily Wang",
      duration: "10 weeks",
      students: 3456,
      lessons: 32,
      thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop",
      category: "Data Science",
      level: "Intermediate" as const,
    },
    {
      id: "4",
      title: "Mobile App Development with React Native",
      instructor: "Alex Martinez",
      duration: "12 weeks",
      students: 1876,
      lessons: 36,
      thumbnail: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=400&fit=crop",
      category: "Mobile Development",
      level: "Intermediate" as const,
    },
    {
      id: "5",
      title: "Machine Learning Basics",
      instructor: "Dr. James Wilson",
      duration: "8 weeks",
      students: 2987,
      lessons: 28,
      thumbnail: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop",
      category: "AI & ML",
      level: "Beginner" as const,
    },
    {
      id: "6",
      title: "Cloud Architecture on AWS",
      instructor: "Linda Park",
      duration: "10 weeks",
      students: 1654,
      lessons: 30,
      thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=400&fit=crop",
      category: "Cloud Computing",
      level: "Advanced" as const,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* <Header /> */}
      
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Explore Courses</h1>
          <p className="text-muted-foreground text-lg">Discover your next learning adventure</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search courses..."
              className="pl-10 h-12"
            />
          </div>
          <Button variant="outline" size="lg" className="gap-2">
            <Filter className="h-4 w-4" />
            Filters
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allCourses.map((course) => (
            <CourseCard key={course.id} {...course} />
          ))}
        </div>
      </main>
    </div>
  );
};

export default Courses;
