import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useTenantAuth } from "@/modules/tenant/contexts/TenantAuthContext";
import { useToast } from "@/hooks/use-toast";

export interface LessonPlan {
  id: string;
  school_id: string;
  created_by: string;
  created_by_name: string;
  title: string;
  subject: string;
  class_level: string;
  term: string;
  week_number: number;
  topic: string;
  sub_topic: string;
  duration_minutes: number;
  objectives: string[];
  previous_knowledge: string;
  teaching_aids: string;
  teaching_methods: string[];
  presentation_steps: PresentationStep[];
  evaluation: string;
  assignment: string;
  conclusion: string;
  status: string;
  approved_by: string | null;
  approved_by_name: string | null;
  approved_at: string | null;
  rejection_reason: string | null;
  lesson_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface PresentationStep {
  title: string;
  teacher_activity: string;
  learner_activity: string;
  duration: number;
}

export interface LessonPlanFormData {
  title: string;
  subject: string;
  class_level: string;
  term: string;
  week_number: number;
  topic: string;
  sub_topic: string;
  duration_minutes: number;
  objectives: string[];
  previous_knowledge: string;
  teaching_aids: string;
  teaching_methods: string[];
  presentation_steps: PresentationStep[];
  evaluation: string;
  assignment: string;
  conclusion: string;
  lesson_date: string | null;
}

export const CLASS_LEVELS = [
  "Creche", "Nursery 1", "Nursery 2", "Nursery 3",
  "Primary 1", "Primary 2", "Primary 3", "Primary 4", "Primary 5", "Primary 6",
  "JSS 1", "JSS 2", "JSS 3",
  "SS 1", "SS 2", "SS 3",
];

export const TERMS = ["1st Term", "2nd Term", "3rd Term"];

export const NIGERIAN_SUBJECTS = [
  "Mathematics", "English Language", "Basic Science", "Basic Technology",
  "Social Studies", "Civic Education", "Agricultural Science",
  "Business Studies", "Computer Studies/ICT", "Home Economics",
  "Fine Arts", "Music", "Physical & Health Education",
  "French", "Arabic", "Yoruba", "Igbo", "Hausa",
  "Christian Religious Studies", "Islamic Religious Studies",
  "Biology", "Chemistry", "Physics", "Further Mathematics",
  "Economics", "Government", "Geography", "Literature in English",
  "History", "Technical Drawing", "Food & Nutrition",
  "Financial Accounting", "Commerce",
];

export function useLessonPlans() {
  const [plans, setPlans] = useState<LessonPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const { schoolAssignment, tenantUser, user } = useTenantAuth();
  const { toast } = useToast();
  const schoolId = schoolAssignment?.school_id;

  const fetchPlans = useCallback(async () => {
    if (!schoolId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("lesson_plans")
      .select("*")
      .eq("school_id", schoolId)
      .order("created_at", { ascending: false });

    if (error) {
      toast({ title: "Error", description: "Failed to load lesson plans", variant: "destructive" });
    } else {
      setPlans((data || []).map(d => ({
        ...d,
        objectives: d.objectives || [],
        teaching_methods: d.teaching_methods || [],
        presentation_steps: (d.presentation_steps as unknown as PresentationStep[]) || [],
        lesson_date: (d as any).lesson_date || null,
      })));
    }
    setLoading(false);
  }, [schoolId, toast]);

  useEffect(() => { fetchPlans(); }, [fetchPlans]);

  const createPlan = async (formData: LessonPlanFormData, submitForApproval = false) => {
    if (!schoolId || !user?.id) return false;
    const { error } = await supabase.from("lesson_plans").insert([{
      school_id: schoolId,
      created_by: user.id,
      created_by_name: tenantUser?.full_name || "",
      ...formData,
      presentation_steps: JSON.parse(JSON.stringify(formData.presentation_steps)),
      status: submitForApproval ? "submitted" : "draft",
    } as any]);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    toast({ title: "Success", description: submitForApproval ? "Lesson plan submitted for approval" : "Lesson plan saved as draft" });
    await fetchPlans();
    return true;
  };

  const updatePlan = async (id: string, formData: Partial<LessonPlanFormData> & { status?: string }) => {
    const updateData = { ...formData } as Record<string, unknown>;
    if (formData.presentation_steps) {
      updateData.presentation_steps = JSON.parse(JSON.stringify(formData.presentation_steps));
    }
    const { error } = await supabase.from("lesson_plans").update(updateData as never).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    toast({ title: "Success", description: "Lesson plan updated" });
    await fetchPlans();
    return true;
  };

  const deletePlan = async (id: string) => {
    const { error } = await supabase.from("lesson_plans").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    toast({ title: "Success", description: "Lesson plan deleted" });
    await fetchPlans();
    return true;
  };

  const duplicatePlan = async (plan: LessonPlan) => {
    if (!schoolId || !user?.id) return false;
    const { error } = await supabase.from("lesson_plans").insert([{
      school_id: schoolId,
      created_by: user.id,
      created_by_name: tenantUser?.full_name || "",
      title: `${plan.title} (Copy)`,
      subject: plan.subject,
      class_level: plan.class_level,
      term: plan.term,
      week_number: plan.week_number,
      topic: plan.topic,
      sub_topic: plan.sub_topic,
      duration_minutes: plan.duration_minutes,
      objectives: plan.objectives,
      previous_knowledge: plan.previous_knowledge,
      teaching_aids: plan.teaching_aids,
      teaching_methods: plan.teaching_methods,
      presentation_steps: JSON.parse(JSON.stringify(plan.presentation_steps)),
      evaluation: plan.evaluation,
      assignment: plan.assignment,
      conclusion: plan.conclusion,
      lesson_date: plan.lesson_date,
      status: "draft",
    } as any]);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    toast({ title: "Duplicated", description: "Lesson plan duplicated as draft" });
    await fetchPlans();
    return true;
  };

  const approvePlan = async (id: string) => {
    if (!user?.id) return false;
    const { error } = await supabase.from("lesson_plans").update({
      status: "approved",
      approved_by: user.id,
      approved_by_name: tenantUser?.full_name || "",
      approved_at: new Date().toISOString(),
      rejection_reason: null,
    }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    toast({ title: "Approved", description: "Lesson plan has been approved" });
    await fetchPlans();
    return true;
  };

  const rejectPlan = async (id: string, reason: string) => {
    if (!user?.id) return false;
    const { error } = await supabase.from("lesson_plans").update({
      status: "rejected",
      approved_by: user.id,
      approved_by_name: tenantUser?.full_name || "",
      approved_at: new Date().toISOString(),
      rejection_reason: reason,
    }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    toast({ title: "Rejected", description: "Lesson plan has been rejected" });
    await fetchPlans();
    return true;
  };

  return { plans, loading, createPlan, updatePlan, deletePlan, duplicatePlan, approvePlan, rejectPlan, refetch: fetchPlans };
}
