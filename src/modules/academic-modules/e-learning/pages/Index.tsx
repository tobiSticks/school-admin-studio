import { Button } from "../components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, Award, TrendingUp, PlayCircle, CheckCircle2, Star, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "../assets/hero-learning.jpg";
import "../index.css";


const Index = () => {
  const features = [
    {
      icon: BookOpen,
      title: "Rich Course Library",
      description: "Access thousands of courses across multiple disciplines and skill levels",
    },
    {
      icon: Users,
      title: "Expert Instructors",
      description: "Learn from industry professionals and experienced educators",
    },
    {
      icon: Award,
      title: "Earn Certificates",
      description: "Get recognized for your achievements with verified certificates",
    },
    {
      icon: TrendingUp,
      title: "Track Progress",
      description: "Monitor your learning journey with detailed analytics and insights",
    },
  ];

  const popularCourses = [
    {
      id: "1",
      title: "Web Development Bootcamp",
      instructor: "Sarah Johnson",
      rating: 4.8,
      students: 15234,
      thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&h=400&fit=crop",
    },
    {
      id: "2",
      title: "Data Science Fundamentals",
      instructor: "Dr. Emily Wang",
      rating: 4.9,
      students: 12456,
      thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop",
    },
    {
      id: "3",
      title: "Digital Marketing Mastery",
      instructor: "Mike Chen",
      rating: 4.7,
      students: 9876,
      thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            {/* <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-primary">
              <BookOpen className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              EduLearn
            </span> */}
          </div>
          <nav className="flex items-center gap-6">
            <a href="#features" className="hidden md:inline text-sm font-medium text-foreground/80 hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#courses" className="hidden md:inline text-sm font-medium text-foreground/80 hover:text-foreground transition-colors">
              Courses
            </a>
            <Link to="/configuration">
              <Button variant="ghost" size="icon">
                <Settings className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/courses">
              <Button variant="hero">Explore Courses</Button>
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-90" />
        <img
          src={heroImage}
          alt="Students learning together"
          className="absolute inset-0 w-full h-full object-cover mix-blend-overlay"
        />
        <div className="relative container py-24 md:py-32">
          <div className="max-w-3xl">
            <Badge className="mb-6 bg-card/90 text-foreground backdrop-blur">
              🎓 Next-Generation Learning Platform
            </Badge>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 text-primary-foreground leading-tight">
              Transform Your Future with Expert-Led Courses
            </h1>
            <p className="text-xl md:text-2xl text-primary-foreground/90 mb-8 leading-relaxed">
              Join thousands of learners advancing their careers with our comprehensive online education platform
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/courses">
                <Button size="lg" variant="hero" className="gap-2">
                  <PlayCircle className="h-5 w-5" />
                  Explore Courses
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button size="lg" variant="outline" className="bg-card/90 backdrop-blur border-card hover:bg-card">
                  View Dashboard
                </Button>
              </Link>
            </div>
            <div className="flex items-center gap-8 mt-12 text-primary-foreground/90">
              <div>
                <p className="text-3xl font-bold">50K+</p>
                <p className="text-sm">Active Students</p>
              </div>
              <div>
                <p className="text-3xl font-bold">500+</p>
                <p className="text-sm">Expert Courses</p>
              </div>
              <div>
                <p className="text-3xl font-bold">95%</p>
                <p className="text-sm">Success Rate</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="container py-24">
        <div className="text-center mb-16">
          <Badge className="mb-4" variant="secondary">
            Why Choose EduLearn
          </Badge>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Everything You Need to Succeed
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Our platform provides all the tools and resources for an exceptional learning experience
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <CardContent className="pt-8 pb-6 text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-primary mb-4 group-hover:shadow-glow transition-shadow">
                  <feature.icon className="h-8 w-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section id="courses" className="bg-muted/30 py-24">
        <div className="container">
          <div className="text-center mb-16">
            <Badge className="mb-4" variant="secondary">
              Popular Courses
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Start Learning Today
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Join thousands of students already learning on our platform
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {popularCourses.map((course) => (
              <Card key={course.id} className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                <div className="relative h-48 overflow-hidden bg-muted">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                    {course.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">{course.instructor}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-accent text-accent" />
                      <span className="font-semibold">{course.rating}</span>
                      <span className="text-sm text-muted-foreground">
                        ({course.students.toLocaleString()})
                      </span>
                    </div>
                    <Link to={`/course/${course.id}`}>
                      <Button size="sm">Enroll</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link to="/courses">
              <Button size="lg" variant="hero">
                View All Courses
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="container py-24">
        <Card className="overflow-hidden bg-gradient-primary">
          <CardContent className="p-12 text-center">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-primary-foreground">
              Ready to Start Learning?
            </h2>
            <p className="text-xl text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
              Join our community of learners and take the first step towards achieving your goals
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/courses">
                <Button size="lg" className="bg-card text-foreground hover:bg-card/90">
                  Browse Courses
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>

    </div>
  );
};

export default Index;
