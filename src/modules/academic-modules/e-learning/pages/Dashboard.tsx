// import {Header} from "@/components/Header";
import CourseCard from "../components/CourseCard";
import StatsCard from "../components/StatsCard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { BookOpen, Award, Clock, TrendingUp, UserPlus, Users, Check, ChevronsUpDown, Plus, CheckSquare, Square } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useActivityLog } from "../hooks/useActivityLog";
import { ActivityLog } from "../components/ActivityLog";
import { StaffIdentification } from "../components/StaffIdentification";

interface Course {
  id: string;
  title: string;
  instructor: string;
  duration: string;
  students: number;
  lessons: number;
  progress?: number;
  thumbnail: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { activities, staffName, updateStaffName, logActivity } = useActivityLog();
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [openStudentCombobox, setOpenStudentCombobox] = useState(false);
  const [openInstructorCombobox, setOpenInstructorCombobox] = useState(false);
  const [openIndividualCourseCombobox, setOpenIndividualCourseCombobox] = useState(false);
  const [openClassCourseCombobox, setOpenClassCourseCombobox] = useState(false);
  const [openClassNameCombobox, setOpenClassNameCombobox] = useState(false);
  const [className, setClassName] = useState("");
  const [numberOfStudents, setNumberOfStudents] = useState("");
  const [selectedStudentsForClass, setSelectedStudentsForClass] = useState<string[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [openAddCourse, setOpenAddCourse] = useState(false);
  
  // New course form fields
  const [newCourse, setNewCourse] = useState({
    title: "",
    instructor: "",
    duration: "",
    students: "",
    lessons: "",
    thumbnail: "",
    category: "",
    level: "Beginner" as "Beginner" | "Intermediate" | "Advanced",
  });

  // Mock student data - replace with actual data from database
  const students = [
    { id: "1", name: "Alice Johnson" },
    { id: "2", name: "Bob Smith" },
    { id: "3", name: "Charlie Davis" },
    { id: "4", name: "Diana Martinez" },
    { id: "5", name: "Ethan Brown" },
    { id: "6", name: "Fiona Wilson" },
    { id: "7", name: "George Taylor" },
    { id: "8", name: "Hannah Anderson" },
    { id: "9", name: "Isaac Thompson" },
    { id: "10", name: "Julia Garcia" },
  ];

  // Mock instructor data
  const instructors = [
    { id: "1", name: "Sarah Johnson" },
    { id: "2", name: "Mike Chen" },
    { id: "3", name: "Dr. Emily Wang" },
    { id: "4", name: "Prof. James Smith" },
    { id: "5", name: "Dr. Maria Garcia" },
    { id: "6", name: "David Brown" },
    { id: "7", name: "Lisa Anderson" },
    { id: "8", name: "Dr. Robert Taylor" },
  ];

  // Mock class list
  const classList = [
    { id: "1", name: "JSS 1" },
    { id: "2", name: "JSS 2" },
    { id: "3", name: "JSS 3" },
    { id: "4", name: "SS 1" },
    { id: "5", name: "SS 2" },
    { id: "6", name: "SS 3" },
  ];

  const enrolledCourses = [
    {
      id: "1",
      title: "Advanced React Patterns and Best Practices",
      instructor: "Sarah Johnson",
      duration: "8 weeks",
      students: 1234,
      lessons: 24,
      progress: 65,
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
      progress: 30,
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
      progress: 85,
      thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop",
      category: "Data Science",
      level: "Intermediate" as const,
    },
  ];

  const handleAddCourse = () => {
    if (!newCourse.title || !newCourse.instructor || !newCourse.duration || !newCourse.category) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const course: Course = {
      id: Date.now().toString(),
      title: newCourse.title,
      instructor: newCourse.instructor,
      duration: newCourse.duration,
      students: parseInt(newCourse.students) || 0,
      lessons: 0,
      thumbnail: newCourse.thumbnail || "https://images.unsplash.com/photo-1516397281156-ca07cf9746fc?w=800&h=400&fit=crop",
      category: newCourse.category,
      level: newCourse.level,
    };

    const updatedCourses = [...courses, course];
    setCourses(updatedCourses);
    localStorage.setItem("courses", JSON.stringify(updatedCourses));
    
    logActivity(
      "Course Added",
      `New course "${course.title}" created by ${course.instructor}`
    );

    toast({
      title: "Course Created",
      description: "Course has been created successfully",
    });

    setNewCourse({
      title: "",
      instructor: "",
      duration: "",
      students: "",
      lessons: "",
      thumbnail: "",
      category: "",
      level: "Beginner",
    });
    setOpenAddCourse(false);
  };

  const handleDeleteCourse = (id: string) => {
    const course = courses.find(c => c.id === id);
    setCourses(courses.filter(c => c.id !== id));
    
    logActivity(
      "Course Deleted",
      `Course "${course?.title}" was removed from the system`
    );

    toast({
      title: "Course Deleted",
      description: `Course "${course?.title}" has been removed`,
    });
  };

  const handleEnrollStudent = () => {
    if (!selectedCourse || !selectedStudent) {
      toast({
        title: "Error",
        description: "Please select both a course and a student",
        variant: "destructive",
      });
      return;
    }
    const student = students.find(s => s.id === selectedStudent);
    const course = courses.find(c => c.id === selectedCourse);
    
    logActivity(
      "Student Enrolled",
      `${student?.name} enrolled in "${course?.title}"`
    );
    
    toast({
      title: "Success",
      description: `${student?.name} has been enrolled in the course`,
    });
    setSelectedCourse("");
    setSelectedStudent("");
  };

  const handleToggleStudentSelection = (studentId: string) => {
    setSelectedStudentsForClass(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAllStudents = () => {
    if (selectedStudentsForClass.length === students.length) {
      setSelectedStudentsForClass([]);
    } else {
      setSelectedStudentsForClass(students.map(s => s.id));
    }
  };

  const handleEnrollClass = () => {
    if (!selectedCourse || !className || selectedStudentsForClass.length === 0) {
      toast({
        title: "Error",
        description: "Please select a course, enter class name, and select at least one student",
        variant: "destructive",
      });
      return;
    }
    
    const course = courses.find(c => c.id === selectedCourse);
    const enrolledStudentNames = selectedStudentsForClass
      .map(id => students.find(s => s.id === id)?.name)
      .filter(Boolean);
    
    logActivity(
      "Class Enrolled",
      `Class "${className}" with ${selectedStudentsForClass.length} students enrolled in "${course?.title}": ${enrolledStudentNames.join(", ")}`
    );
    
    toast({
      title: "Success",
      description: `${selectedStudentsForClass.length} student${selectedStudentsForClass.length > 1 ? 's' : ''} from class "${className}" enrolled successfully`,
    });
    setSelectedCourse("");
    setClassName("");
    setSelectedStudentsForClass([]);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* <Header /> */}
      
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Welcome back, Student!</h1>
          <p className="text-muted-foreground text-lg">Continue your learning journey</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatsCard
            title="Enrolled Courses"
            value={3}
            icon={BookOpen}
            gradient="primary"
          />
          <StatsCard
            title="Completed"
            value={12}
            icon={Award}
            trend={{ value: 15, positive: true }}
            gradient="secondary"
          />
          <StatsCard
            title="Learning Hours"
            value={48}
            icon={Clock}
            trend={{ value: 8, positive: true }}
            gradient="accent"
          />
          <StatsCard
            title="Progress Rate"
            value="87%"
            icon={TrendingUp}
            trend={{ value: 12, positive: true }}
            gradient="primary"
          />
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">My Courses</h2>
            <div className="flex gap-2">
              <StaffIdentification staffName={staffName} onUpdate={updateStaffName} />
              <Dialog open={openAddCourse} onOpenChange={setOpenAddCourse}>
                <DialogTrigger asChild>
                  <Button className="gap-2" variant="secondary">
                    <Plus className="h-4 w-4" />
                    Add Course
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Course</DialogTitle>
                    <DialogDescription>
                      Create a new course in the system
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="course-title">Course Title *</Label>
                      <Input
                        id="course-title"
                        placeholder="e.g., Advanced React Patterns"
                        value={newCourse.title}
                        onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Instructor *</Label>
                      <Popover open={openInstructorCombobox} onOpenChange={setOpenInstructorCombobox}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openInstructorCombobox}
                            className="w-full justify-between"
                          >
                            {newCourse.instructor || "Search for an instructor..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                          <Command>
                            <CommandInput placeholder="Search instructor..." />
                            <CommandList>
                              <CommandEmpty>No instructor found.</CommandEmpty>
                              <CommandGroup>
                                {instructors.map((instructor) => (
                                  <CommandItem
                                    key={instructor.id}
                                    value={instructor.name}
                                    onSelect={() => {
                                      setNewCourse({ ...newCourse, instructor: instructor.name });
                                      setOpenInstructorCombobox(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        newCourse.instructor === instructor.name ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {instructor.name}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="duration">Duration *</Label>
                      <Input
                        id="duration"
                        placeholder="e.g., 8 weeks"
                        value={newCourse.duration}
                        onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Input
                        id="category"
                        placeholder="e.g., Web Development"
                        value={newCourse.category}
                        onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="level">Level *</Label>
                      <Select value={newCourse.level} onValueChange={(value: "Beginner" | "Intermediate" | "Advanced") => setNewCourse({ ...newCourse, level: value })}>
                        <SelectTrigger id="level">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Beginner">Beginner</SelectItem>
                          <SelectItem value="Intermediate">Intermediate</SelectItem>
                          <SelectItem value="Advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="thumbnail">Thumbnail URL (optional)</Label>
                      <Input
                        id="thumbnail"
                        placeholder="https://..."
                        value={newCourse.thumbnail}
                        onChange={(e) => setNewCourse({ ...newCourse, thumbnail: e.target.value })}
                      />
                    </div>
                    <Button onClick={handleAddCourse} className="w-full gap-2">
                      <Plus className="h-4 w-4" />
                      Add Course
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              <Dialog>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <UserPlus className="h-4 w-4" />
                  Enroll Students
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Enroll Students in Course</DialogTitle>
                  <DialogDescription>
                    Add individual students or an entire class to a course
                  </DialogDescription>
                </DialogHeader>
                <Tabs defaultValue="individual" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="individual">Individual Student</TabsTrigger>
                    <TabsTrigger value="class">Entire Class</TabsTrigger>
                  </TabsList>
                  <TabsContent value="individual" className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Course</Label>
                      <Popover open={openIndividualCourseCombobox} onOpenChange={setOpenIndividualCourseCombobox}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openIndividualCourseCombobox}
                            className="w-full justify-between"
                          >
                            {selectedCourse
                              ? enrolledCourses.find((course) => course.id === selectedCourse)?.title
                              : "Search for a course..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                          <Command>
                            <CommandInput placeholder="Search course..." />
                            <CommandList>
                              <CommandEmpty>No course found.</CommandEmpty>
                              <CommandGroup>
                                {enrolledCourses.map((course) => (
                                  <CommandItem
                                    key={course.id}
                                    value={course.title}
                                    onSelect={() => {
                                      setSelectedCourse(course.id);
                                      setOpenIndividualCourseCombobox(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        selectedCourse === course.id ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {course.title}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-2">
                      <Label>Select Student</Label>
                      <Popover open={openStudentCombobox} onOpenChange={setOpenStudentCombobox}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openStudentCombobox}
                            className="w-full justify-between"
                          >
                            {selectedStudent
                              ? students.find((student) => student.id === selectedStudent)?.name
                              : "Search for a student..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                          <Command>
                            <CommandInput placeholder="Search student..." />
                            <CommandList>
                              <CommandEmpty>No student found.</CommandEmpty>
                              <CommandGroup>
                                {students.map((student) => (
                                  <CommandItem
                                    key={student.id}
                                    value={student.name}
                                    onSelect={() => {
                                      setSelectedStudent(student.id);
                                      setOpenStudentCombobox(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        selectedStudent === student.id ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {student.name}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <Button onClick={handleEnrollStudent} className="w-full gap-2">
                      <UserPlus className="h-4 w-4" />
                      Enroll Student
                    </Button>
                  </TabsContent>
                  <TabsContent value="class" className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Course</Label>
                      <Popover open={openClassCourseCombobox} onOpenChange={setOpenClassCourseCombobox}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openClassCourseCombobox}
                            className="w-full justify-between"
                          >
                            {selectedCourse
                              ? enrolledCourses.find((course) => course.id === selectedCourse)?.title
                              : "Search for a course..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                          <Command>
                            <CommandInput placeholder="Search course..." />
                            <CommandList>
                              <CommandEmpty>No course found.</CommandEmpty>
                              <CommandGroup>
                                {enrolledCourses.map((course) => (
                                  <CommandItem
                                    key={course.id}
                                    value={course.title}
                                    onSelect={() => {
                                      setSelectedCourse(course.id);
                                      setOpenClassCourseCombobox(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        selectedCourse === course.id ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {course.title}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-2">
                      <Label>Class Name</Label>
                      <Popover open={openClassNameCombobox} onOpenChange={setOpenClassNameCombobox}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openClassNameCombobox}
                            className="w-full justify-between"
                          >
                            {className || "Search for a class..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-full p-0">
                          <Command>
                            <CommandInput placeholder="Search class..." />
                            <CommandList>
                              <CommandEmpty>No class found.</CommandEmpty>
                              <CommandGroup>
                                {classList.map((classItem) => (
                                  <CommandItem
                                    key={classItem.id}
                                    value={classItem.name}
                                    onSelect={() => {
                                      setClassName(classItem.name);
                                      setOpenClassNameCombobox(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        className === classItem.name ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {classItem.name}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label>Select Students</Label>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleSelectAllStudents}
                          className="h-auto p-0 text-xs"
                        >
                          {selectedStudentsForClass.length === students.length ? "Deselect All" : "Select All"}
                        </Button>
                      </div>
                      <div className="border rounded-lg max-h-64 overflow-y-auto">
                        <div className="p-2 space-y-1">
                          {students.map((student) => (
                            <div
                              key={student.id}
                              onClick={() => handleToggleStudentSelection(student.id)}
                              className="flex items-center gap-3 p-3 rounded-md hover:bg-muted cursor-pointer transition-colors"
                            >
                              {selectedStudentsForClass.includes(student.id) ? (
                                <CheckSquare className="h-5 w-5 text-primary" />
                              ) : (
                                <Square className="h-5 w-5 text-muted-foreground" />
                              )}
                              <span className="text-sm">{student.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {selectedStudentsForClass.length} student{selectedStudentsForClass.length !== 1 ? 's' : ''} selected
                      </p>
                    </div>
                    <Button onClick={handleEnrollClass} className="w-full gap-2">
                      <Users className="h-4 w-4" />
                      Enroll Selected Students
                    </Button>
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {courses.map((course) => (
              <CourseCard key={course.id} {...course} onDelete={handleDeleteCourse} />
            ))}
          </div>

          <ActivityLog activities={activities} />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
