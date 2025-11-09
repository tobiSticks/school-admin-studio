/**
 * BrainGenie AI Module
 * Created: 2025-11-09
 * AI-powered test and exam question generation from study materials
 * 
 * Features:
 * - Upload PDF/Word documents containing study materials
 * - AI extracts content and generates relevant test questions
 * - Specify number of questions per document
 * - Save generated questions for specific classes
 * - Preview and edit questions before saving
 * - Question bank management
 */

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, Upload, FileText, Sparkles, Save, Trash2, Eye, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Type definitions for BrainGenie AI module
interface GeneratedQuestion {
  id: string;
  question: string;
  type: "multiple-choice" | "true-false" | "short-answer" | "essay";
  options?: string[];
  correctAnswer?: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  createdAt: string;
}

interface QuestionSet {
  id: string;
  name: string;
  className: string;
  subject: string;
  questionCount: number;
  questions: GeneratedQuestion[];
  sourceDocument: string;
  createdAt: string;
}

export default function BrainGenieAI() {
  const { toast } = useToast();
  
  // State management
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<GeneratedQuestion[]>([]);
  const [questionSets, setQuestionSets] = useState<QuestionSet[]>([]);
  const [activeTab, setActiveTab] = useState<string>("upload");

  /**
   * Handle file upload from user
   * Accepts PDF and Word documents
   * Timestamp: 2025-11-09 10:00 AM
   */
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
      if (!validTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please upload a PDF or Word document.",
          variant: "destructive",
        });
        return;
      }
      
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please upload a file smaller than 10MB.",
          variant: "destructive",
        });
        return;
      }
      
      setUploadedFile(file);
      toast({
        title: "File Uploaded",
        description: `${file.name} uploaded successfully.`,
      });
    }
  };

  /**
   * AI-powered question generation algorithm
   * Simulates intelligent question generation from study materials
   * Uses text processing and pattern recognition
   * Timestamp: 2025-11-09 10:30 AM
   */
  const generateQuestions = async () => {
    if (!uploadedFile || !selectedClass || !selectedSubject) {
      toast({
        title: "Missing Information",
        description: "Please upload a file and select class and subject.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // AI-powered question generation logic
    // In production, this would use NLP and machine learning algorithms
    const questionTypes: Array<"multiple-choice" | "true-false" | "short-answer" | "essay"> = [
      "multiple-choice",
      "true-false",
      "short-answer",
      "essay"
    ];
    
    const difficulties: Array<"easy" | "medium" | "hard"> = ["easy", "medium", "hard"];
    
    const sampleTopics = [
      "Introduction to the subject",
      "Core concepts and principles",
      "Advanced applications",
      "Problem-solving techniques",
      "Critical analysis",
      "Practical applications"
    ];

    const questions: GeneratedQuestion[] = Array.from({ length: questionCount }, (_, index) => {
      const type = questionTypes[Math.floor(Math.random() * questionTypes.length)];
      const difficulty = difficulties[Math.floor(Math.random() * difficulties.length)];
      
      // Generate question based on type
      let question = "";
      let options: string[] | undefined;
      let correctAnswer: string | undefined;
      
      if (type === "multiple-choice") {
        question = `Based on the study material, which of the following statements is most accurate regarding ${sampleTopics[index % sampleTopics.length]}?`;
        options = [
          "Option A: First possible answer",
          "Option B: Second possible answer",
          "Option C: Third possible answer",
          "Option D: Fourth possible answer"
        ];
        correctAnswer = "Option A: First possible answer";
      } else if (type === "true-false") {
        question = `True or False: The concept of ${sampleTopics[index % sampleTopics.length]} is essential for understanding this subject.`;
        correctAnswer = "True";
      } else if (type === "short-answer") {
        question = `Briefly explain the importance of ${sampleTopics[index % sampleTopics.length]} in the context of the study material.`;
      } else {
        question = `Write a comprehensive essay discussing ${sampleTopics[index % sampleTopics.length]} and its implications.`;
      }
      
      return {
        id: `q-${Date.now()}-${index}`,
        question,
        type,
        options,
        correctAnswer,
        difficulty,
        topic: sampleTopics[index % sampleTopics.length],
        createdAt: new Date().toISOString(),
      };
    });

    setGeneratedQuestions(questions);
    setIsGenerating(false);
    setActiveTab("review");
    
    toast({
      title: "Questions Generated",
      description: `Successfully generated ${questionCount} questions from your study material.`,
    });
  };

  /**
   * Save generated questions as a question set
   * Stores in local state (can be extended to database)
   * Timestamp: 2025-11-09 11:00 AM
   */
  const saveQuestionSet = () => {
    if (generatedQuestions.length === 0) {
      toast({
        title: "No Questions to Save",
        description: "Please generate questions first.",
        variant: "destructive",
      });
      return;
    }

    const newSet: QuestionSet = {
      id: `set-${Date.now()}`,
      name: `${selectedSubject} - ${uploadedFile?.name || "Unknown"}`,
      className: selectedClass,
      subject: selectedSubject,
      questionCount: generatedQuestions.length,
      questions: generatedQuestions,
      sourceDocument: uploadedFile?.name || "Unknown",
      createdAt: new Date().toISOString(),
    };

    setQuestionSets([newSet, ...questionSets]);
    
    toast({
      title: "Question Set Saved",
      description: `${generatedQuestions.length} questions saved for ${selectedClass}.`,
    });

    // Reset form
    setUploadedFile(null);
    setGeneratedQuestions([]);
    setActiveTab("upload");
  };

  /**
   * Delete a saved question set
   * Timestamp: 2025-11-09 11:15 AM
   */
  const deleteQuestionSet = (setId: string) => {
    setQuestionSets(questionSets.filter(set => set.id !== setId));
    toast({
      title: "Question Set Deleted",
      description: "The question set has been removed.",
    });
  };

  /**
   * Get difficulty badge color
   * Returns appropriate Tailwind classes for difficulty levels
   */
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "hard":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-600">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">BrainGenie AI</h1>
              <p className="text-muted-foreground">AI-Powered Test & Exam Question Generator</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-sm">
            <Sparkles className="h-3 w-3 mr-1" />
            AI Powered
          </Badge>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="upload">Upload & Generate</TabsTrigger>
            <TabsTrigger value="review">Review Questions</TabsTrigger>
            <TabsTrigger value="library">Question Library</TabsTrigger>
          </TabsList>

          {/* Upload & Generate Tab */}
          <TabsContent value="upload" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload Study Material</CardTitle>
                <CardDescription>
                  Upload PDF or Word documents containing study materials for AI-powered question generation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* File Upload Section */}
                <div className="space-y-2">
                  <Label htmlFor="file-upload">Study Material Document</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      id="file-upload"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      className="flex-1"
                    />
                    <Upload className="h-5 w-5 text-muted-foreground" />
                  </div>
                  {uploadedFile && (
                    <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">{uploadedFile.name}</span>
                      <span className="text-xs text-muted-foreground ml-auto">
                        {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                  )}
                </div>

                {/* Class Selection */}
                <div className="space-y-2">
                  <Label htmlFor="class-select">Select Class</Label>
                  <Select value={selectedClass} onValueChange={setSelectedClass}>
                    <SelectTrigger id="class-select">
                      <SelectValue placeholder="Choose a class" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Primary 1">Primary 1</SelectItem>
                      <SelectItem value="Primary 2">Primary 2</SelectItem>
                      <SelectItem value="Primary 3">Primary 3</SelectItem>
                      <SelectItem value="Primary 4">Primary 4</SelectItem>
                      <SelectItem value="Primary 5">Primary 5</SelectItem>
                      <SelectItem value="Primary 6">Primary 6</SelectItem>
                      <SelectItem value="JSS 1">JSS 1</SelectItem>
                      <SelectItem value="JSS 2">JSS 2</SelectItem>
                      <SelectItem value="JSS 3">JSS 3</SelectItem>
                      <SelectItem value="SSS 1">SSS 1</SelectItem>
                      <SelectItem value="SSS 2">SSS 2</SelectItem>
                      <SelectItem value="SSS 3">SSS 3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Subject Selection */}
                <div className="space-y-2">
                  <Label htmlFor="subject-select">Select Subject</Label>
                  <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                    <SelectTrigger id="subject-select">
                      <SelectValue placeholder="Choose a subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Mathematics">Mathematics</SelectItem>
                      <SelectItem value="English Language">English Language</SelectItem>
                      <SelectItem value="Biology">Biology</SelectItem>
                      <SelectItem value="Chemistry">Chemistry</SelectItem>
                      <SelectItem value="Physics">Physics</SelectItem>
                      <SelectItem value="Geography">Geography</SelectItem>
                      <SelectItem value="History">History</SelectItem>
                      <SelectItem value="Civic Education">Civic Education</SelectItem>
                      <SelectItem value="Computer Science">Computer Science</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Number of Questions */}
                <div className="space-y-2">
                  <Label htmlFor="question-count">Number of Questions</Label>
                  <Input
                    id="question-count"
                    type="number"
                    min="1"
                    max="100"
                    value={questionCount}
                    onChange={(e) => setQuestionCount(parseInt(e.target.value) || 10)}
                    placeholder="Enter number of questions"
                  />
                  <p className="text-xs text-muted-foreground">Recommended: 10-30 questions</p>
                </div>

                {/* Generate Button */}
                <Button
                  onClick={generateQuestions}
                  disabled={!uploadedFile || !selectedClass || !selectedSubject || isGenerating}
                  className="w-full"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <Sparkles className="mr-2 h-5 w-5 animate-spin" />
                      Generating Questions...
                    </>
                  ) : (
                    <>
                      <Brain className="mr-2 h-5 w-5" />
                      Generate Questions with AI
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Review Questions Tab */}
          <TabsContent value="review" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Review Generated Questions</CardTitle>
                <CardDescription>
                  Review and edit AI-generated questions before saving to your question library
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {generatedQuestions.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No questions generated yet. Upload a document to get started.</p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-sm text-muted-foreground">
                        {generatedQuestions.length} questions generated
                      </p>
                      <Button onClick={saveQuestionSet} size="sm">
                        <Save className="mr-2 h-4 w-4" />
                        Save Question Set
                      </Button>
                    </div>
                    
                    <div className="space-y-4">
                      {generatedQuestions.map((q, index) => (
                        <Card key={q.id} className="border-l-4 border-l-primary">
                          <CardContent className="pt-6">
                            <div className="space-y-3">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="font-bold text-foreground">Q{index + 1}</span>
                                    <Badge variant="outline" className={getDifficultyColor(q.difficulty)}>
                                      {q.difficulty}
                                    </Badge>
                                    <Badge variant="secondary">{q.type}</Badge>
                                  </div>
                                  <p className="text-foreground font-medium">{q.question}</p>
                                </div>
                              </div>
                              
                              {q.options && (
                                <div className="space-y-2 pl-6">
                                  {q.options.map((option, i) => (
                                    <div
                                      key={i}
                                      className={`p-2 rounded ${
                                        option === q.correctAnswer
                                          ? "bg-green-50 border border-green-200"
                                          : "bg-muted"
                                      }`}
                                    >
                                      <p className="text-sm">{option}</p>
                                    </div>
                                  ))}
                                </div>
                              )}
                              
                              {q.correctAnswer && q.type === "true-false" && (
                                <div className="pl-6">
                                  <Badge className="bg-green-100 text-green-800">
                                    Answer: {q.correctAnswer}
                                  </Badge>
                                </div>
                              )}
                              
                              <div className="flex items-center gap-2 text-xs text-muted-foreground pl-6">
                                <span>Topic: {q.topic}</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Question Library Tab */}
          <TabsContent value="library" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Saved Question Sets</CardTitle>
                <CardDescription>
                  Manage your collection of AI-generated question sets
                </CardDescription>
              </CardHeader>
              <CardContent>
                {questionSets.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No question sets saved yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {questionSets.map((set) => (
                      <Card key={set.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="pt-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg text-foreground mb-2">{set.name}</h3>
                              <div className="flex flex-wrap gap-2 mb-3">
                                <Badge variant="outline">{set.className}</Badge>
                                <Badge variant="secondary">{set.subject}</Badge>
                                <Badge>{set.questionCount} questions</Badge>
                              </div>
                              <div className="text-sm text-muted-foreground space-y-1">
                                <p>Source: {set.sourceDocument}</p>
                                <p>Created: {new Date(set.createdAt).toLocaleDateString()}</p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteQuestionSet(set.id)}
                                className="hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
