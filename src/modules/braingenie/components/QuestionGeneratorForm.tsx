import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Brain, Upload, FileText, Sparkles, Zap, GraduationCap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as pdfjsLib from "pdfjs-dist";
import ExamBoardSelector from "./ExamBoardSelector";
import { EXAM_BOARD_CONFIG, EXAM_TYPES, NIGERIAN_SUBJECTS, CLASS_LEVELS, type ExamBoard, type ExamType, type GeneratePayload, type GeneratedQuestionRaw } from "../types";

if (typeof window !== "undefined") {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs`;
}

async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    fullText += textContent.items.map((item: any) => item.str).join(" ") + "\n";
  }
  return fullText.trim();
}

export interface ExamMeta {
  subject: string;
  classLevel: string;
  examBoard: ExamBoard;
  fileName: string;
  examType: ExamType;
  schoolName: string;
  timeAllowed: string;
  instructions: string;
  term: string;
}

interface QuestionGeneratorFormProps {
  onGenerated: (questions: GeneratedQuestionRaw[], meta: ExamMeta) => void;
  isGenerating: boolean;
  onGenerate: (payload: GeneratePayload) => Promise<GeneratedQuestionRaw[]>;
}

export default function QuestionGeneratorForm({ onGenerated, isGenerating, onGenerate }: QuestionGeneratorFormProps) {
  const { toast } = useToast();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [examBoard, setExamBoard] = useState<ExamBoard>("jamb");
  const [subject, setSubject] = useState("");
  const [classLevel, setClassLevel] = useState("");
  const [questionCount, setQuestionCount] = useState(EXAM_BOARD_CONFIG.jamb.defaultCount);
  const [term, setTerm] = useState("1st Term");
  const [quality, setQuality] = useState<"standard" | "deep">("deep");
  const [generationPhase, setGenerationPhase] = useState<string>("");

  // Exam metadata
  const [examType, setExamType] = useState<ExamType>("exam");
  const [schoolName, setSchoolName] = useState("");
  const [timeAllowed, setTimeAllowed] = useState("");
  const [instructions, setInstructions] = useState("");

  // Section counts for WAEC/NECO
  const [sectionACt, setSectionACt] = useState(40);
  const [sectionBCt, setSectionBCt] = useState(6);
  const [sectionCCt, setSectionCCt] = useState(4);

  const handleBoardChange = (board: ExamBoard) => {
    setExamBoard(board);
    setQuestionCount(EXAM_BOARD_CONFIG[board].defaultCount);
    if (board === "waec") { setSectionACt(50); setSectionBCt(6); setSectionCCt(4); }
    else if (board === "neco") { setSectionACt(60); setSectionBCt(6); setSectionCCt(0); }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["application/pdf"].includes(file.type)) {
      toast({ title: "Invalid File", description: "Please upload a PDF document.", variant: "destructive" });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File Too Large", description: "Max 10MB.", variant: "destructive" });
      return;
    }
    setUploadedFile(file);
    toast({ title: "File Uploaded", description: file.name });
  };

  const handleGenerate = async () => {
    if (!uploadedFile || !subject || !classLevel) {
      toast({ title: "Missing Info", description: "Upload a file and select subject & class.", variant: "destructive" });
      return;
    }

    setGenerationPhase(quality === "deep" ? "Phase 1: Analyzing study material deeply..." : "Extracting content...");
    toast({ title: "Reading Document", description: "Extracting content..." });
    let documentText = "";
    try {
      documentText = await extractTextFromPDF(uploadedFile);
    } catch {
      toast({ title: "PDF Error", description: "Could not extract text.", variant: "destructive" });
      setGenerationPhase("");
      return;
    }
    if (documentText.length < 100) {
      toast({ title: "Not Enough Content", description: "Document too short.", variant: "destructive" });
      setGenerationPhase("");
      return;
    }

    const config = EXAM_BOARD_CONFIG[examBoard];
    const sections = examBoard === "jamb"
      ? [{ type: "objective" as const, count: questionCount, section: "A" as const }]
      : examBoard === "waec"
        ? [
          { type: "objective" as const, count: sectionACt, section: "A" as const },
          { type: "theory" as const, count: sectionBCt, section: "B" as const },
          { type: "essay" as const, count: sectionCCt, section: "C" as const },
        ]
        : examBoard === "neco"
          ? [
            { type: "objective" as const, count: sectionACt, section: "A" as const },
            { type: "theory" as const, count: sectionBCt, section: "B" as const },
          ]
          : [{ type: "objective" as const, count: questionCount, section: "A" as const }];

    if (quality === "deep") {
      setGenerationPhase("Phase 1: AI is deeply analyzing your study material...");
      // Small delay so the UI updates before the long request
      await new Promise(r => setTimeout(r, 100));
    }

    toast({ title: "Generating Questions", description: quality === "deep" ? "Deep analysis mode — this may take 1-2 minutes for WAEC/NECO quality..." : `Using ${config.label} format with AI...` });

    // After a delay, update phase for deep mode
    let phaseTimer: ReturnType<typeof setTimeout> | undefined;
    if (quality === "deep") {
      phaseTimer = setTimeout(() => {
        setGenerationPhase("Phase 2: Generating high-quality questions from analysis...");
      }, 15000); // Assume phase 1 takes ~15s
    }

    const questions = await onGenerate({
      documentText,
      subject,
      classLevel,
      examBoard,
      questionCount,
      sections,
      quality,
    });

    if (phaseTimer) clearTimeout(phaseTimer);
    setGenerationPhase("");

    if (questions.length > 0) {
      onGenerated(questions, {
        subject,
        classLevel,
        examBoard,
        fileName: uploadedFile.name,
        examType,
        schoolName,
        timeAllowed,
        instructions,
        term,
      });
      toast({ title: "Questions Generated!", description: `${questions.length} questions created in ${config.label} format.` });
    }
  };

  const showSections = examBoard === "waec" || examBoard === "neco";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generate Exam Questions</CardTitle>
        <CardDescription>Upload study material and configure exam paper settings</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Exam Paper Config */}
        <div className="p-4 bg-muted/30 rounded-lg border border-border space-y-4">
          <Label className="text-base font-semibold">Exam Paper Settings</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs">School Name</Label>
              <Input value={schoolName} onChange={e => setSchoolName(e.target.value)} placeholder="e.g., Kings College Lagos" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Exam Type</Label>
              <Select value={examType} onValueChange={(v) => setExamType(v as ExamType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EXAM_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Time Allowed</Label>
              <Input value={timeAllowed} onChange={e => setTimeAllowed(e.target.value)} placeholder="e.g., 2 Hours 30 Minutes" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Term</Label>
              <Select value={term} onValueChange={setTerm}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1st Term">1st Term</SelectItem>
                  <SelectItem value="2nd Term">2nd Term</SelectItem>
                  <SelectItem value="3rd Term">3rd Term</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Instructions (optional)</Label>
            <Textarea value={instructions} onChange={e => setInstructions(e.target.value)} placeholder="e.g., Answer ALL questions in Section A and any THREE from Section B" rows={2} />
          </div>
        </div>

        {/* Generation Quality */}
        <div className="p-4 bg-muted/30 rounded-lg border border-border space-y-3">
          <Label className="text-base font-semibold">Generation Quality</Label>
          <RadioGroup value={quality} onValueChange={(v) => setQuality(v as "standard" | "deep")} className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${quality === "standard" ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"}`}>
              <RadioGroupItem value="standard" className="mt-1" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-amber-500" />
                  <span className="font-medium text-sm">Standard</span>
                </div>
                <p className="text-xs text-muted-foreground">Fast generation (~30s). Good for practice tests and CA assessments.</p>
              </div>
            </label>
            <label className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${quality === "deep" ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"}`}>
              <RadioGroupItem value="deep" className="mt-1" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-primary" />
                  <span className="font-medium text-sm">Deep Analysis</span>
                  <span className="text-[10px] px-1.5 py-0.5 bg-primary/10 text-primary rounded-full font-medium">WAEC/NECO Quality</span>
                </div>
                <p className="text-xs text-muted-foreground">Two-phase AI reasoning (~1-2 min). Deeply analyzes material, creates plausible distractors from real misconceptions.</p>
              </div>
            </label>
          </RadioGroup>
        </div>

        {/* Exam Board */}
        <div className="space-y-2">
          <Label className="text-base font-semibold">Exam Board Format</Label>
          <ExamBoardSelector value={examBoard} onChange={handleBoardChange} />
        </div>

        {/* File Upload */}
        <div className="space-y-2">
          <Label>Study Material (PDF)</Label>
          <div className="flex items-center gap-4">
            <Input type="file" accept=".pdf" onChange={handleFileUpload} className="flex-1" />
            <Upload className="h-5 w-5 text-muted-foreground" />
          </div>
          {uploadedFile && (
            <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
              <FileText className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">{uploadedFile.name}</span>
              <span className="text-xs text-muted-foreground ml-auto">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</span>
            </div>
          )}
        </div>

        {/* Subject & Class */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Subject</Label>
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
              <SelectContent>
                {NIGERIAN_SUBJECTS.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Class Level</Label>
            <Select value={classLevel} onValueChange={setClassLevel}>
              <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
              <SelectContent>
                {CLASS_LEVELS.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Question Count */}
        {!showSections ? (
          <div className="space-y-2">
            <Label>Number of Questions</Label>
            <Input type="number" min={1} max={100} value={questionCount} onChange={(e) => setQuestionCount(parseInt(e.target.value) || 10)} />
          </div>
        ) : (
          <div className="space-y-3">
            <Label className="text-base font-semibold">Section Breakdown</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Section A — Objectives</Label>
                <Input type="number" min={0} max={100} value={sectionACt} onChange={(e) => setSectionACt(parseInt(e.target.value) || 0)} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Section B — Theory</Label>
                <Input type="number" min={0} max={20} value={sectionBCt} onChange={(e) => setSectionBCt(parseInt(e.target.value) || 0)} />
              </div>
              {examBoard === "waec" && (
                <div className="space-y-1">
                  <Label className="text-xs">Section C — Essay</Label>
                  <Input type="number" min={0} max={10} value={sectionCCt} onChange={(e) => setSectionCCt(parseInt(e.target.value) || 0)} />
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Total: {sectionACt + sectionBCt + (examBoard === "waec" ? sectionCCt : 0)} questions
            </p>
          </div>
        )}

        {/* Generate */}
        <Button onClick={handleGenerate} disabled={!uploadedFile || !subject || !classLevel || isGenerating} className="w-full" size="lg">
          {isGenerating ? (
            <><Sparkles className="mr-2 h-5 w-5 animate-spin" />{generationPhase || "Generating with AI..."}</>
          ) : (
            <><Brain className="mr-2 h-5 w-5" />Generate {EXAM_BOARD_CONFIG[examBoard].label} Questions</>
          )}
        </Button>
        {isGenerating && quality === "deep" && (
          <p className="text-xs text-center text-muted-foreground animate-pulse">
            Deep Analysis mode uses advanced AI reasoning to produce WAEC/NECO-standard questions. This takes 1-2 minutes.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
