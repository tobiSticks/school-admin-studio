import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { QuestionBank, Question, GeneratePayload, GeneratedQuestionRaw } from "../types";

export function useQuestionBanks(schoolId: string | undefined) {
  return useQuery({
    queryKey: ["braingenie-banks", schoolId],
    queryFn: async () => {
      if (!schoolId) return [];
      const { data, error } = await supabase
        .from("braingenie_question_banks" as any)
        .select("*")
        .eq("school_id", schoolId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as QuestionBank[];
    },
    enabled: !!schoolId,
  });
}

export function useQuestionsByBank(bankId: string | undefined) {
  return useQuery({
    queryKey: ["braingenie-questions", bankId],
    queryFn: async () => {
      if (!bankId) return [];
      const { data, error } = await supabase
        .from("braingenie_questions" as any)
        .select("*")
        .eq("bank_id", bankId)
        .order("question_number", { ascending: true });
      if (error) throw error;
      return (data || []) as unknown as Question[];
    },
    enabled: !!bankId,
  });
}

export function useSaveQuestionBank(schoolId: string | undefined) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (payload: {
      title: string;
      subject: string;
      classLevel: string;
      examBoard: string;
      term: string;
      academicSession: string;
      sourceDocumentName: string;
      questions: GeneratedQuestionRaw[];
      userId: string;
      examType?: string;
      schoolName?: string;
      timeAllowed?: string;
      instructions?: string;
    }) => {
      if (!schoolId) throw new Error("No school selected");

      // Insert bank
      const { data: bank, error: bankError } = await supabase
        .from("braingenie_question_banks" as any)
        .insert({
          school_id: schoolId,
          title: payload.title,
          subject: payload.subject,
          class_level: payload.classLevel,
          exam_board: payload.examBoard,
          term: payload.term,
          academic_session: payload.academicSession,
          source_document_name: payload.sourceDocumentName,
          total_questions: payload.questions.length,
          created_by: payload.userId,
          exam_type: payload.examType || 'exam',
          school_name: payload.schoolName || null,
          time_allowed: payload.timeAllowed || null,
          instructions: payload.instructions || null,
        } as any)
        .select()
        .single();
      if (bankError) throw bankError;

      const bankData = bank as unknown as QuestionBank;

      // Insert questions
      const questionRows = payload.questions.map((q) => ({
        bank_id: bankData.id,
        school_id: schoolId,
        question_number: q.question_number,
        question_text: q.question_text,
        question_type: q.question_type,
        option_a: q.option_a || null,
        option_b: q.option_b || null,
        option_c: q.option_c || null,
        option_d: q.option_d || null,
        option_e: q.option_e || null,
        correct_answer: q.correct_answer || null,
        marks: q.marks,
        cognitive_level: q.cognitive_level,
        section: q.section,
        model_answer: q.model_answer || null,
        passage_text: q.passage_text || null,
        sub_questions: q.sub_questions || null,
      }));

      const { error: qError } = await supabase
        .from("braingenie_questions" as any)
        .insert(questionRows as any);
      if (qError) throw qError;

      return bankData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["braingenie-banks"] });
      toast({ title: "Question Bank Saved", description: "Questions saved to your library." });
    },
    onError: (err: any) => {
      toast({ title: "Save Failed", description: err.message, variant: "destructive" });
    },
  });
}

export function useDeleteQuestionBank() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (bankId: string) => {
      const { error } = await supabase
        .from("braingenie_question_banks" as any)
        .delete()
        .eq("id", bankId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["braingenie-banks"] });
      toast({ title: "Deleted", description: "Question bank removed." });
    },
    onError: (err: any) => {
      toast({ title: "Delete Failed", description: err.message, variant: "destructive" });
    },
  });
}

export function useGenerateQuestions() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);

  const generate = async (payload: GeneratePayload): Promise<GeneratedQuestionRaw[]> => {
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("braingenie-generate", {
        body: {
          documentText: payload.documentText,
          subject: payload.subject,
          classLevel: payload.classLevel,
          examBoard: payload.examBoard,
          questionCount: payload.questionCount,
          sections: payload.sections,
          quality: payload.quality || 'standard',
        },
      });

      if (error) throw error;
      if (data?.error) {
        toast({ title: "Generation Error", description: data.error, variant: "destructive" });
        return [];
      }

      return data.questions || [];
    } catch (err: any) {
      toast({ title: "Generation Failed", description: err.message, variant: "destructive" });
      return [];
    } finally {
      setIsGenerating(false);
    }
  };

  return { generate, isGenerating };
}
