import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useTenantAuth } from "@/modules/tenant/contexts/TenantAuthContext";
import { useToast } from "@/hooks/use-toast";

export interface CurriculumTopic {
  id: string;
  school_id: string;
  created_by: string;
  subject: string;
  class_level: string;
  term: string;
  week_number: number;
  topic: string;
  sub_topic: string;
  learning_objectives: string[];
  learning_activities: string[];
  teaching_resources: string[];
  assessment_methods: string[];
  periods_required: number;
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CurriculumFormData {
  subject: string;
  class_level: string;
  term: string;
  week_number: number;
  topic: string;
  sub_topic: string;
  learning_objectives: string[];
  learning_activities: string[];
  teaching_resources: string[];
  assessment_methods: string[];
  periods_required: number;
}

export function useCurriculum() {
  const [topics, setTopics] = useState<CurriculumTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const { schoolAssignment, user } = useTenantAuth();
  const { toast } = useToast();
  const schoolId = schoolAssignment?.school_id;

  const fetchTopics = useCallback(async () => {
    if (!schoolId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("curriculum_topics")
      .select("*")
      .eq("school_id", schoolId)
      .order("week_number", { ascending: true });

    if (error) {
      toast({ title: "Error", description: "Failed to load curriculum topics", variant: "destructive" });
    } else {
      setTopics((data || []).map(d => ({
        ...d,
        learning_objectives: d.learning_objectives || [],
        learning_activities: d.learning_activities || [],
        teaching_resources: d.teaching_resources || [],
        assessment_methods: d.assessment_methods || [],
      })));
    }
    setLoading(false);
  }, [schoolId, toast]);

  useEffect(() => { fetchTopics(); }, [fetchTopics]);

  const createTopic = async (formData: CurriculumFormData) => {
    if (!schoolId || !user?.id) return false;
    const { error } = await supabase.from("curriculum_topics").insert({
      school_id: schoolId,
      created_by: user.id,
      ...formData,
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    toast({ title: "Success", description: "Curriculum topic added" });
    await fetchTopics();
    return true;
  };

  const updateTopic = async (id: string, formData: Partial<CurriculumFormData>) => {
    const { error } = await supabase.from("curriculum_topics").update(formData).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    toast({ title: "Success", description: "Topic updated" });
    await fetchTopics();
    return true;
  };

  const toggleCompleted = async (id: string, completed: boolean) => {
    const { error } = await supabase.from("curriculum_topics").update({
      is_completed: completed,
      completed_at: completed ? new Date().toISOString() : null,
    }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    await fetchTopics();
    return true;
  };

  const deleteTopic = async (id: string) => {
    const { error } = await supabase.from("curriculum_topics").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return false;
    }
    toast({ title: "Success", description: "Topic deleted" });
    await fetchTopics();
    return true;
  };

  return { topics, loading, createTopic, updateTopic, deleteTopic, toggleCompleted, refetch: fetchTopics };
}
