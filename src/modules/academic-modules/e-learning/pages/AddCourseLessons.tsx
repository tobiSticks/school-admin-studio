import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {Header} from "@/components/Header";
import { Button } from "../components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Plus, Trash2, ArrowLeft, Play, FolderPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useActivityLog } from "../hooks/useActivityLog";

// Helper function to convert YouTube URLs to embed format
const getYouTubeEmbedUrl = (url: string): string | null => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  
  if (match && match[2].length === 11) {
    return `https://www.youtube.com/embed/${match[2]}`;
  }
  
  return null;
};

// Helper function to validate video URL
const isValidVideoUrl = (url: string): boolean => {
  // Check for YouTube
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    return getYouTubeEmbedUrl(url) !== null;
  }
  
  // Check for Vimeo
  if (url.includes('vimeo.com')) {
    return true;
  }
  
  // Check for direct video files
  const videoExtensions = ['.mp4', '.webm', '.ogg'];
  return videoExtensions.some(ext => url.toLowerCase().includes(ext));
};

interface Lesson {
  id: string;
  title: string;
  videoUrl: string;
  duration: string;
}

interface Section {
  id: string;
  title: string;
  lessons: Lesson[];
}

const AddCourseLessons = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { logActivity } = useActivityLog();
  const courseData = location.state?.course;

  const [sections, setSections] = useState<Section[]>([]);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [newLesson, setNewLesson] = useState({
    title: "",
    videoUrl: "",
    duration: "",
    sectionId: "",
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleAddSection = () => {
    if (!newSectionTitle.trim()) {
      toast({
        title: "Error",
        description: "Please enter a section title",
        variant: "destructive",
      });
      return;
    }

    const section: Section = {
      id: Date.now().toString(),
      title: newSectionTitle,
      lessons: [],
    };

    setSections([...sections, section]);
    setNewSectionTitle("");

    toast({
      title: "Section Created",
      description: `${section.title} has been created`,
    });

    logActivity("Section Created", `Created section "${section.title}" in course "${courseData?.title}"`);
  };

  const handleAddLesson = (sectionId: string) => {
    if (!newLesson.title || !newLesson.videoUrl || !newLesson.duration) {
      toast({
        title: "Error",
        description: "Please fill in all lesson fields",
        variant: "destructive",
      });
      return;
    }

    if (!isValidVideoUrl(newLesson.videoUrl)) {
      toast({
        title: "Invalid Video URL",
        description: "Please enter a valid YouTube, Vimeo, or direct video URL",
        variant: "destructive",
      });
      return;
    }

    const lesson: Lesson = {
      id: Date.now().toString(),
      title: newLesson.title,
      videoUrl: newLesson.videoUrl,
      duration: newLesson.duration,
    };

    setSections(sections.map(section =>
      section.id === sectionId
        ? { ...section, lessons: [...section.lessons, lesson] }
        : section
    ));

    setNewLesson({ title: "", videoUrl: "", duration: "", sectionId: "" });
    setPreviewUrl(null);
    
    toast({
      title: "Lesson Added",
      description: `${lesson.title} has been added successfully`,
    });

    logActivity("Lesson Added", `Added lesson "${lesson.title}" to course "${courseData?.title}"`);
  };

  const handlePreviewVideo = () => {
    if (newLesson.videoUrl && isValidVideoUrl(newLesson.videoUrl)) {
      const embedUrl = getYouTubeEmbedUrl(newLesson.videoUrl);
      setPreviewUrl(embedUrl || newLesson.videoUrl);
    } else {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid video URL to preview",
        variant: "destructive",
      });
    }
  };

  const handleDeleteLesson = (sectionId: string, lessonId: string) => {
    let deletedLesson: Lesson | undefined;
    
    setSections(sections.map(section => {
      if (section.id === sectionId) {
        deletedLesson = section.lessons.find(l => l.id === lessonId);
        return { ...section, lessons: section.lessons.filter(l => l.id !== lessonId) };
      }
      return section;
    }));
    
    toast({
      title: "Lesson Deleted",
      description: `${deletedLesson?.title} has been removed`,
    });

    logActivity("Lesson Deleted", `Deleted lesson "${deletedLesson?.title}" from course "${courseData?.title}"`);
  };

  const handleDeleteSection = (sectionId: string) => {
    const section = sections.find(s => s.id === sectionId);
    setSections(sections.filter(s => s.id !== sectionId));
    
    toast({
      title: "Section Deleted",
      description: `${section?.title} and its lessons have been removed`,
    });

    logActivity("Section Deleted", `Deleted section "${section?.title}" from course "${courseData?.title}"`);
  };

  const handleFinish = () => {
    const totalLessons = sections.reduce((acc, section) => acc + section.lessons.length, 0);
    
    if (totalLessons === 0) {
      toast({
        title: "No Lessons",
        description: "Please add at least one lesson before finishing",
        variant: "destructive",
      });
      return;
    }

    // Update the course with sections in localStorage
    const storedCourses = localStorage.getItem("courses");
    if (storedCourses) {
      const courses = JSON.parse(storedCourses);
      const updatedCourses = courses.map((course: any) => 
        course.id === courseData?.id 
          ? { ...course, sections: sections, lessons: totalLessons }
          : course
      );
      localStorage.setItem("courses", JSON.stringify(updatedCourses));
    }

    toast({
      title: "Course Complete",
      description: `${courseData?.title} has been created with ${sections.length} sections and ${totalLessons} lessons`,
    });

    logActivity("Course Completed", `Finished adding lessons to "${courseData?.title}" (${sections.length} sections, ${totalLessons} lessons)`);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate("/dashboard")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Add Lessons to: {courseData?.title || "Course"}
          </h1>
          <p className="text-muted-foreground">
            Organize your course into sections with video lessons
          </p>
        </div>

        <div className="space-y-6">
          {/* Add Section Form */}
          <Card>
            <CardHeader>
              <CardTitle>Create New Section</CardTitle>
              <CardDescription>Organize your course content into sections</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g., Getting Started with React"
                  value={newSectionTitle}
                  onChange={(e) => setNewSectionTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSection()}
                  className="flex-1"
                />
                <Button onClick={handleAddSection} className="gap-2">
                  <FolderPlus className="h-4 w-4" />
                  Add Section
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Sections List */}
          {sections.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Course Sections ({sections.length})</CardTitle>
                <CardDescription>Manage your sections and lessons</CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {sections.map((section, sectionIndex) => (
                    <AccordionItem key={section.id} value={section.id}>
                      <AccordionTrigger className="hover:no-underline">
                        <div className="flex items-center justify-between w-full pr-4">
                          <span className="font-semibold text-left">
                            Section {sectionIndex + 1}: {section.title}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {section.lessons.length} lesson{section.lessons.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-4 pt-4">
                          {/* Section Actions */}
                          <div className="flex justify-end">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteSection(section.id)}
                              className="text-destructive gap-2"
                            >
                              <Trash2 className="h-4 w-4" />
                              Delete Section
                            </Button>
                          </div>

                          {/* Add Lesson Form */}
                          <div className="border rounded-lg p-4 bg-muted/30 space-y-4">
                            <h4 className="font-medium">Add Lesson to this Section</h4>
                            
                            <div className="space-y-2">
                              <Label htmlFor={`title-${section.id}`}>Lesson Title</Label>
                              <Input
                                id={`title-${section.id}`}
                                placeholder="Introduction to the topic"
                                value={newLesson.sectionId === section.id ? newLesson.title : ""}
                                onChange={(e) => setNewLesson({ ...newLesson, title: e.target.value, sectionId: section.id })}
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor={`videoUrl-${section.id}`}>Video URL</Label>
                              <div className="flex gap-2">
                                <Input
                                  id={`videoUrl-${section.id}`}
                                  placeholder="https://www.youtube.com/watch?v=..."
                                  value={newLesson.sectionId === section.id ? newLesson.videoUrl : ""}
                                  onChange={(e) => {
                                    setNewLesson({ ...newLesson, videoUrl: e.target.value, sectionId: section.id });
                                    setPreviewUrl(null);
                                  }}
                                  className="flex-1"
                                />
                                <Button 
                                  type="button"
                                  variant="outline"
                                  size="icon"
                                  onClick={handlePreviewVideo}
                                  disabled={!newLesson.videoUrl || newLesson.sectionId !== section.id}
                                >
                                  <Play className="h-4 w-4" />
                                </Button>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Supports YouTube, Vimeo, and direct video links
                              </p>
                            </div>

                            {previewUrl && newLesson.sectionId === section.id && (
                              <div className="space-y-2">
                                <Label>Video Preview</Label>
                                <div className="aspect-video w-full rounded-lg overflow-hidden bg-muted">
                                  <iframe
                                    src={previewUrl}
                                    className="w-full h-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                  />
                                </div>
                              </div>
                            )}

                            <div className="space-y-2">
                              <Label htmlFor={`duration-${section.id}`}>Duration</Label>
                              <Input
                                id={`duration-${section.id}`}
                                placeholder="15 mins"
                                value={newLesson.sectionId === section.id ? newLesson.duration : ""}
                                onChange={(e) => setNewLesson({ ...newLesson, duration: e.target.value, sectionId: section.id })}
                              />
                            </div>

                            <Button onClick={() => handleAddLesson(section.id)} className="w-full gap-2">
                              <Plus className="h-4 w-4" />
                              Add Lesson
                            </Button>
                          </div>

                          {/* Lessons List */}
                          {section.lessons.length > 0 && (
                            <div className="space-y-3">
                              <h4 className="font-medium">Lessons</h4>
                              {section.lessons.map((lesson, lessonIndex) => {
                                const embedUrl = getYouTubeEmbedUrl(lesson.videoUrl);
                                
                                return (
                                  <div
                                    key={lesson.id}
                                    className="border border-border rounded-lg bg-card overflow-hidden"
                                  >
                                    <div className="p-4">
                                      <div className="flex items-start justify-between mb-3">
                                        <div className="flex-1">
                                          <p className="font-medium text-card-foreground">
                                            {lessonIndex + 1}. {lesson.title}
                                          </p>
                                          <p className="text-sm text-muted-foreground mt-1">
                                            Duration: {lesson.duration}
                                          </p>
                                        </div>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          onClick={() => handleDeleteLesson(section.id, lesson.id)}
                                          className="ml-2"
                                        >
                                          <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                      </div>
                                      
                                      {embedUrl ? (
                                        <div className="aspect-video w-full rounded-lg overflow-hidden bg-muted">
                                          <iframe
                                            src={embedUrl}
                                            className="w-full h-full"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                          />
                                        </div>
                                      ) : (
                                        <a 
                                          href={lesson.videoUrl} 
                                          target="_blank" 
                                          rel="noopener noreferrer"
                                          className="text-xs text-primary hover:underline block mt-2"
                                        >
                                          {lesson.videoUrl}
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="mt-8 flex justify-end">
          <Button onClick={handleFinish} variant="hero" size="lg">
            Finish & Save Course
          </Button>
        </div>
      </main>
    </div>
  );
};

export default AddCourseLessons;
