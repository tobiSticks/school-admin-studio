import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, Sparkles, BookOpen, PenTool } from "lucide-react";
import QuestionGeneratorForm from "@/modules/braingenie/components/QuestionGeneratorForm";
import type { ExamMeta } from "@/modules/braingenie/components/QuestionGeneratorForm";
import GeneratedQuestionsReview from "@/modules/braingenie/components/GeneratedQuestionsReview";
import QuestionBankLibrary from "@/modules/braingenie/components/QuestionBankLibrary";
import ExamFormatPreview from "@/modules/braingenie/components/ExamFormatPreview";
import ManualQuestionEntry from "@/modules/braingenie/components/ManualQuestionEntry";
import { useGenerateQuestions, useQuestionBanks, useQuestionsByBank, useSaveQuestionBank, useDeleteQuestionBank } from "@/modules/braingenie/hooks/useBrainGenie";
import { exportExamPDF } from "@/modules/braingenie/lib/exportExamPDF";
import type { ExamBoard, GeneratedQuestionRaw, QuestionBank } from "@/modules/braingenie/types";
import { useSchoolId } from "@/hooks/useSchoolId";

export default function BrainGenieAI() {
  const schoolId = useSchoolId();
  const [activeTab, setActiveTab] = useState("generate");
  const [generatedQuestions, setGeneratedQuestions] = useState<GeneratedQuestionRaw[]>([]);
  const [meta, setMeta] = useState<ExamMeta | null>(null);
  const [viewingBankId, setViewingBankId] = useState<string | null>(null);

  const { generate, isGenerating } = useGenerateQuestions();
  const { data: banks = [], isLoading: banksLoading } = useQuestionBanks(schoolId);
  const { data: viewQuestions = [] } = useQuestionsByBank(viewingBankId || undefined);
  const saveMutation = useSaveQuestionBank(schoolId);
  const deleteMutation = useDeleteQuestionBank();

  const handleGenerated = (questions: GeneratedQuestionRaw[], m: ExamMeta) => {
    setGeneratedQuestions(questions);
    setMeta(m);
    setActiveTab("review");
  };

  const handleSave = async () => {
    if (!meta || generatedQuestions.length === 0) return;
    const { data: { user } } = await (await import("@/integrations/supabase/client")).supabase.auth.getUser();
    if (!user) return;

    saveMutation.mutate({
      title: `${meta.subject} — ${meta.examBoard.toUpperCase()} — ${meta.classLevel}`,
      subject: meta.subject,
      classLevel: meta.classLevel,
      examBoard: meta.examBoard,
      term: meta.term || "",
      academicSession: "",
      sourceDocumentName: meta.fileName,
      questions: generatedQuestions,
      userId: user.id,
      examType: meta.examType,
      schoolName: meta.schoolName,
      timeAllowed: meta.timeAllowed,
      instructions: meta.instructions,
    }, {
      onSuccess: () => {
        setGeneratedQuestions([]);
        setMeta(null);
        setActiveTab("library");
      },
    });
  };

  const handleExportGenerated = (includeAnswers: boolean) => {
    if (!meta || generatedQuestions.length === 0) return;
    exportExamPDF(generatedQuestions, {
      examBoard: meta.examBoard,
      subject: meta.subject,
      classLevel: meta.classLevel,
      includeAnswers,
      schoolName: meta.schoolName,
      examType: meta.examType,
      timeAllowed: meta.timeAllowed,
      instructions: meta.instructions,
    });
  };

  const viewingBank = banks.find((b) => b.id === viewingBankId);

  if (viewingBankId && viewingBank) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-5xl mx-auto">
          <ExamFormatPreview
            questions={viewQuestions}
            examBoard={viewingBank.exam_board as ExamBoard}
            subject={viewingBank.subject}
            classLevel={viewingBank.class_level}
            bankTitle={viewingBank.title}
            bank={viewingBank as unknown as QuestionBank}
            onBack={() => setViewingBankId(null)}
            onExportPDF={(includeAnswers) =>
              exportExamPDF(viewQuestions, {
                examBoard: viewingBank.exam_board as ExamBoard,
                subject: viewingBank.subject,
                classLevel: viewingBank.class_level,
                title: viewingBank.title,
                includeAnswers,
                schoolName: (viewingBank as any).school_name || "",
                examType: (viewingBank as any).exam_type || "",
                timeAllowed: (viewingBank as any).time_allowed || "",
                instructions: (viewingBank as any).instructions || "",
              })
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-600">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">BrainGenie AI</h1>
              <p className="text-muted-foreground">JAMB • WAEC • NECO Question Generator</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-sm">
            <Sparkles className="h-3 w-3 mr-1" />AI Powered
          </Badge>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="generate">
              <Brain className="h-4 w-4 mr-1" />Generate
            </TabsTrigger>
            <TabsTrigger value="manual">
              <PenTool className="h-4 w-4 mr-1" />Manual Entry
            </TabsTrigger>
            <TabsTrigger value="review">
              Review ({generatedQuestions.length})
            </TabsTrigger>
            <TabsTrigger value="library">
              <BookOpen className="h-4 w-4 mr-1" />Library ({banks.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="generate">
            <QuestionGeneratorForm
              onGenerated={handleGenerated}
              isGenerating={isGenerating}
              onGenerate={generate}
            />
          </TabsContent>

          <TabsContent value="manual">
            <ManualQuestionEntry onComplete={handleGenerated} />
          </TabsContent>

          <TabsContent value="review">
            <GeneratedQuestionsReview
              questions={generatedQuestions}
              examBoard={meta?.examBoard || "custom"}
              subject={meta?.subject || ""}
              classLevel={meta?.classLevel || ""}
              onSave={handleSave}
              onExportPDF={handleExportGenerated}
              isSaving={saveMutation.isPending}
              onUpdateQuestions={setGeneratedQuestions}
            />
          </TabsContent>

          <TabsContent value="library">
            <QuestionBankLibrary
              banks={banks}
              isLoading={banksLoading}
              onView={(id) => setViewingBankId(id)}
              onDelete={(id) => deleteMutation.mutate(id)}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
