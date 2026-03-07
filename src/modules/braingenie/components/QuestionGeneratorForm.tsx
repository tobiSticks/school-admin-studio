import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Brain, Upload, FileText, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as pdfjsLib from "pdfjs-dist";
import ExamBoardSelector from "./ExamBoardSelector";
import { EXAM_BOARD_CONFIG, NIGERIAN_SUBJECTS, CLASS_LEVELS, type ExamBoard, type GeneratePayload, type GeneratedQuestionRaw } from "../types";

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

interface QuestionGeneratorFormProps {
  onGenerated: (questions: GeneratedQuestionRaw[], meta: { subject: string; classLevel: string; examBoard: ExamBoard; fileName: string }) => void;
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

    toast({ title: "Reading Document", description: "Extracting content..." });
    let documentText = "";
    try {
      documentText = await extractTextFromPDF(uploadedFile);
    } catch {
      toast({ title: "PDF Error", description: "Could not extract text.", variant: "destructive" });
      return;
    }
    if (documentText.length < 100) {
      toast({ title: "Not Enough Content", description: "Document too short.", variant: "destructive" });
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

    toast({ title: "Generating Questions", description: `Using ${config.label} format with AI...` });

    const questions = await onGenerate({
      documentText,
      subject,
      classLevel,
      examBoard,
      questionCount,
      sections,
    });

    if (questions.length > 0) {
      onGenerated(questions, { subject, classLevel, examBoard, fileName: uploadedFile.name });
      toast({ title: "Questions Generated!", description: `${questions.length} questions created in ${config.label} format.` });
    }
  };

  const showSections = examBoard === "waec" || examBoard === "neco";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generate Exam Questions</CardTitle>
        <CardDescription>Upload study material and select exam board format</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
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

        {/* Term */}
        <div className="space-y-2">
          <Label>Term</Label>
          <Select value={term} onValueChange={setTerm}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="1st Term">1st Term</SelectItem>
              <SelectItem value="2nd Term">2nd Term</SelectItem>
              <SelectItem value="3rd Term">3rd Term</SelectItem>
            </SelectContent>
          </Select>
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
            <><Sparkles className="mr-2 h-5 w-5 animate-spin" />Generating with AI...</>
          ) : (
            <><Brain className="mr-2 h-5 w-5" />Generate {EXAM_BOARD_CONFIG[examBoard].label} Questions</>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
