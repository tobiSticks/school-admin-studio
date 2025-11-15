import { useState, useEffect, useRef } from "react";
// import {Header} from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Save, RefreshCw, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { calculatePlatformStats } from "../lib/platformStats";
import { Badge } from "@/components/ui/badge";

const Configuration = () => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [realStats, setRealStats] = useState(calculatePlatformStats());
  
  // Platform branding
  const [platformName, setPlatformName] = useState("EduLearn");
  const [platformTagline, setPlatformTagline] = useState("Next-Generation Learning Platform");
  
  // Hero section
  const [heroTitle, setHeroTitle] = useState("Transform Your Future with Expert-Led Courses");
  const [heroDescription, setHeroDescription] = useState("Join thousands of learners advancing their careers with our comprehensive online education platform");
  const [heroImage, setHeroImage] = useState("/src/assets/hero-learning.jpg");
  const [imagePreview, setImagePreview] = useState("/src/assets/hero-learning.jpg");
  
  // Stats - now calculated from real data
  const [activeStudents, setActiveStudents] = useState("");
  const [expertCourses, setExpertCourses] = useState("");
  const [successRate, setSuccessRate] = useState("");

  // Update stats when component mounts
  useEffect(() => {
    refreshStats();
  }, []);

  const refreshStats = () => {
    const stats = calculatePlatformStats();
    setRealStats(stats);
    setActiveStudents(stats.activeStudents);
    setExpertCourses(`${stats.totalCourses}+`);
    setSuccessRate(stats.successRate);
  };
  
  // Features section
  const [featuresTitle, setFeaturesTitle] = useState("Everything You Need to Succeed");
  const [featuresDescription, setFeaturesDescription] = useState("Our platform provides all the tools and resources for an exceptional learning experience");
  
  // Call to action
  const [ctaTitle, setCtaTitle] = useState("Ready to Start Learning?");
  const [ctaDescription, setCtaDescription] = useState("Join our community of learners and take the first step towards achieving your goals");

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid file type",
          description: "Please upload an image file.",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload an image smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setHeroImage(file.name);
        setImagePreview(result);
        toast({
          title: "Image uploaded",
          description: "Hero background image has been updated.",
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setHeroImage("");
    setImagePreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    toast({
      title: "Image removed",
      description: "Hero background image has been removed.",
    });
  };

  const handleSave = () => {
    toast({
      title: "Settings saved",
      description: "Your configuration has been saved successfully.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* <Header /> */}
      <main className="container py-8">
        <div className="space-y-6">
          <div>
            <h1 className="text-4xl font-bold mb-2">Platform Configuration</h1>
            <p className="text-muted-foreground">Customize your EduLearn platform settings and content</p>
          </div>

          <Tabs defaultValue="branding" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="branding">Branding</TabsTrigger>
              <TabsTrigger value="hero">Hero Section</TabsTrigger>
              <TabsTrigger value="features">Features</TabsTrigger>
              <TabsTrigger value="cta">Call to Action</TabsTrigger>
            </TabsList>

            <TabsContent value="branding" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Platform Branding</CardTitle>
                  <CardDescription>Update your platform name and tagline</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="platform-name">Platform Name</Label>
                    <Input
                      id="platform-name"
                      value={platformName}
                      onChange={(e) => setPlatformName(e.target.value)}
                      placeholder="EduLearn"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="platform-tagline">Platform Tagline</Label>
                    <Input
                      id="platform-tagline"
                      value={platformTagline}
                      onChange={(e) => setPlatformTagline(e.target.value)}
                      placeholder="Next-Generation Learning Platform"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Platform Statistics</CardTitle>
                      <CardDescription>Real-time statistics from your EduLearn platform</CardDescription>
                    </div>
                    <Button onClick={refreshStats} variant="outline" size="sm" className="gap-2">
                      <RefreshCw className="h-4 w-4" />
                      Refresh
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2 mb-6">
                    <div className="p-4 border rounded-lg bg-muted/50">
                      <div className="text-sm text-muted-foreground mb-1">Calculated Data</div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm">Total Courses:</span>
                          <Badge variant="secondary">{realStats.totalCourses}</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Total Students:</span>
                          <Badge variant="secondary">{realStats.totalStudents.toLocaleString()}</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Total Instructors:</span>
                          <Badge variant="secondary">{realStats.totalInstructors}</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Total Lessons:</span>
                          <Badge variant="secondary">{realStats.totalLessons}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg bg-primary/5">
                      <div className="text-sm text-muted-foreground mb-1">Display Values</div>
                      <p className="text-xs text-muted-foreground mb-3">Edit how stats appear on your homepage</p>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Active Students:</span>
                          <Badge>{activeStudents}</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Expert Courses:</span>
                          <Badge>{expertCourses}</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Success Rate:</span>
                          <Badge>{successRate}</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="active-students">Active Students (Display)</Label>
                      <Input
                        id="active-students"
                        value={activeStudents}
                        onChange={(e) => setActiveStudents(e.target.value)}
                        placeholder={realStats.activeStudents}
                      />
                      <p className="text-xs text-muted-foreground">Calculated: {realStats.activeStudents}</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="expert-courses">Expert Courses (Display)</Label>
                      <Input
                        id="expert-courses"
                        value={expertCourses}
                        onChange={(e) => setExpertCourses(e.target.value)}
                        placeholder={`${realStats.totalCourses}+`}
                      />
                      <p className="text-xs text-muted-foreground">Calculated: {realStats.totalCourses} courses</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="success-rate">Success Rate (Display)</Label>
                      <Input
                        id="success-rate"
                        value={successRate}
                        onChange={(e) => setSuccessRate(e.target.value)}
                        placeholder={realStats.successRate}
                      />
                      <p className="text-xs text-muted-foreground">Calculated: {realStats.successRate}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="hero" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Hero Section Content</CardTitle>
                  <CardDescription>Customize your homepage hero section</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="hero-title">Hero Title</Label>
                    <Textarea
                      id="hero-title"
                      value={heroTitle}
                      onChange={(e) => setHeroTitle(e.target.value)}
                      placeholder="Transform Your Future with Expert-Led Courses"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hero-description">Hero Description</Label>
                    <Textarea
                      id="hero-description"
                      value={heroDescription}
                      onChange={(e) => setHeroDescription(e.target.value)}
                      placeholder="Join thousands of learners advancing their careers"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hero-image">Hero Background Image</Label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="hero-image-upload"
                    />
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        className="gap-2"
                      >
                        <Upload className="h-4 w-4" />
                        Upload Image
                      </Button>
                      {imagePreview && (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={handleRemoveImage}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        Click to upload (max 5MB, JPG, PNG, WebP)
                        {heroImage && ` • Current: ${heroImage}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Recommended size: 1920×1080px (16:9) or 2560×1440px for best quality
                      </p>
                    </div>
                  </div>
                  {imagePreview && (
                    <div className="space-y-2">
                      <Label>Preview</Label>
                      <div className="rounded-lg overflow-hidden border bg-muted">
                        <img
                          src={imagePreview}
                          alt="Hero preview"
                          className="w-full h-64 object-cover"
                          loading="lazy"
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="features" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Features Section</CardTitle>
                  <CardDescription>Update the features section content</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="features-title">Section Title</Label>
                    <Input
                      id="features-title"
                      value={featuresTitle}
                      onChange={(e) => setFeaturesTitle(e.target.value)}
                      placeholder="Everything You Need to Succeed"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="features-description">Section Description</Label>
                    <Textarea
                      id="features-description"
                      value={featuresDescription}
                      onChange={(e) => setFeaturesDescription(e.target.value)}
                      placeholder="Our platform provides all the tools and resources"
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="cta" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Call to Action Section</CardTitle>
                  <CardDescription>Customize your final call to action</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="cta-title">CTA Title</Label>
                    <Input
                      id="cta-title"
                      value={ctaTitle}
                      onChange={(e) => setCtaTitle(e.target.value)}
                      placeholder="Ready to Start Learning?"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cta-description">CTA Description</Label>
                    <Textarea
                      id="cta-description"
                      value={ctaDescription}
                      onChange={(e) => setCtaDescription(e.target.value)}
                      placeholder="Join our community of learners"
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-4">
            <Button variant="outline">Reset to Defaults</Button>
            <Button onClick={handleSave} className="gap-2">
              <Save className="h-4 w-4" />
              Save Changes
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Configuration;
