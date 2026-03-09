import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Assignment, AssignmentQuestion, AssignmentSubmission, StudentAnswer } from '../types';
import { toast } from 'sonner';

export function useAssignments(schoolId: string | undefined) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAssignments = useCallback(async () => {
    if (!schoolId) return;
    setLoading(true);
    try {
      // Also auto-submit expired assignments on load
      await supabase.rpc('auto_submit_expired_assignments', { p_school_id: schoolId });

      const { data, error } = await supabase
        .from('assignments')
        .select('*')
        .eq('school_id', schoolId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAssignments((data || []).map(a => ({
        ...a,
        category: a.category as any,
        status: a.status as any,
        attachment_urls: (a.attachment_urls as unknown as string[]) || [],
      })));
    } catch (err: any) {
      console.error('Error fetching assignments:', err);
    }
    setLoading(false);
  }, [schoolId]);

  useEffect(() => { fetchAssignments(); }, [fetchAssignments]);

  return { assignments, loading, refetch: fetchAssignments };
}

export function useAssignmentQuestions(assignmentId: string | undefined) {
  const [questions, setQuestions] = useState<AssignmentQuestion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!assignmentId) return;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('assignment_questions')
        .select('*')
        .eq('assignment_id', assignmentId)
        .order('question_number', { ascending: true });
      if (error) console.error(error);
      setQuestions((data as unknown as AssignmentQuestion[]) || []);
      setLoading(false);
    })();
  }, [assignmentId]);

  return { questions, loading };
}

export function useAssignmentSubmissions(assignmentId: string | undefined) {
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSubmissions = useCallback(async () => {
    if (!assignmentId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('assignment_submissions')
      .select('*')
      .eq('assignment_id', assignmentId)
      .order('created_at', { ascending: false });
    if (error) console.error(error);
    setSubmissions((data || []).map(s => ({
      ...s,
      status: s.status as any,
      answers: (s.answers as unknown as StudentAnswer[]) || [],
      attachment_urls: (s.attachment_urls as unknown as string[]) || [],
    })));
    setLoading(false);
  }, [assignmentId]);

  useEffect(() => { fetchSubmissions(); }, [fetchSubmissions]);

  return { submissions, loading, refetch: fetchSubmissions };
}

export function useStudentSubmission(assignmentId: string | undefined, studentId: string | undefined) {
  const [submission, setSubmission] = useState<AssignmentSubmission | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSubmission = useCallback(async () => {
    if (!assignmentId || !studentId) { setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('assignment_submissions')
      .select('*')
      .eq('assignment_id', assignmentId)
      .eq('student_id', studentId)
      .maybeSingle();
    if (error) console.error(error);
    if (data) {
      setSubmission({
        ...data,
        status: data.status as any,
        answers: (data.answers as unknown as StudentAnswer[]) || [],
        attachment_urls: (data.attachment_urls as unknown as string[]) || [],
      });
    } else {
      setSubmission(null);
    }
    setLoading(false);
  }, [assignmentId, studentId]);

  useEffect(() => { fetchSubmission(); }, [fetchSubmission]);

  return { submission, loading, refetch: fetchSubmission };
}

interface CreateAssignmentInput {
  school_id: string;
  title: string;
  description: string;
  subject: string;
  class_level: string;
  class_arm: string;
  teacher_id: string;
  teacher_name: string;
  due_date: string;
  duration_minutes: number;
  total_marks: number;
  category: string;
  term: string;
  academic_session: string;
  allow_late_submission: boolean;
  late_penalty_percent: number;
  status: string;
  instructions: string;
  created_by: string;
  questions: Omit<AssignmentQuestion, 'id' | 'assignment_id' | 'school_id' | 'created_at'>[];
}

export async function createAssignment(input: CreateAssignmentInput) {
  const { questions, ...assignmentData } = input;

  const { data: assignment, error: assignErr } = await supabase
    .from('assignments')
    .insert(assignmentData)
    .select()
    .single();

  if (assignErr) throw assignErr;

  if (questions.length > 0) {
    const questionRows = questions.map((q, i) => ({
      assignment_id: assignment.id,
      school_id: input.school_id,
      question_number: i + 1,
      question_type: q.question_type,
      question_text: q.question_text,
      option_a: q.option_a || null,
      option_b: q.option_b || null,
      option_c: q.option_c || null,
      option_d: q.option_d || null,
      option_e: q.option_e || null,
      correct_answer: q.correct_answer || null,
      marks: q.marks,
    }));

    const { error: qErr } = await supabase
      .from('assignment_questions')
      .insert(questionRows);

    if (qErr) throw qErr;
  }

  return assignment;
}

export async function updateAssignment(
  assignmentId: string,
  updates: Partial<{
    title: string;
    description: string;
    subject: string;
    class_level: string;
    class_arm: string;
    due_date: string;
    duration_minutes: number;
    total_marks: number;
    category: string;
    term: string;
    academic_session: string;
    allow_late_submission: boolean;
    late_penalty_percent: number;
    status: string;
    instructions: string;
  }>
) {
  const { error } = await supabase
    .from('assignments')
    .update(updates)
    .eq('id', assignmentId);
  if (error) throw error;
}

export async function deleteAssignment(assignmentId: string) {
  // Delete questions first
  await supabase.from('assignment_questions').delete().eq('assignment_id', assignmentId);
  await supabase.from('assignment_submissions').delete().eq('assignment_id', assignmentId);
  const { error } = await supabase.from('assignments').delete().eq('id', assignmentId);
  if (error) throw error;
}

export async function duplicateAssignment(assignment: Assignment, schoolId: string, userId: string, teacherName: string) {
  // Fetch questions from original
  const { data: origQuestions } = await supabase
    .from('assignment_questions')
    .select('*')
    .eq('assignment_id', assignment.id)
    .order('question_number');

  const newAssignment = await createAssignment({
    school_id: schoolId,
    title: `${assignment.title} (Copy)`,
    description: assignment.description,
    subject: assignment.subject,
    class_level: assignment.class_level,
    class_arm: assignment.class_arm,
    teacher_id: userId,
    teacher_name: teacherName,
    due_date: assignment.due_date,
    duration_minutes: assignment.duration_minutes,
    total_marks: assignment.total_marks,
    category: assignment.category,
    term: assignment.term,
    academic_session: assignment.academic_session,
    allow_late_submission: assignment.allow_late_submission,
    late_penalty_percent: assignment.late_penalty_percent,
    status: 'draft',
    instructions: assignment.instructions,
    created_by: userId,
    questions: (origQuestions || []).map(q => ({
      question_number: q.question_number,
      question_type: q.question_type as any,
      question_text: q.question_text,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      option_e: q.option_e,
      correct_answer: q.correct_answer,
      marks: q.marks,
    })),
  });

  return newAssignment;
}

export async function startAssignment(
  assignmentId: string,
  schoolId: string,
  studentId: string,
  studentName: string,
  studentClass: string
) {
  // Check existing
  const { data: existing } = await supabase
    .from('assignment_submissions')
    .select('id')
    .eq('assignment_id', assignmentId)
    .eq('student_id', studentId)
    .maybeSingle();

  if (existing) return existing;

  const { data, error } = await supabase
    .from('assignment_submissions')
    .insert({
      assignment_id: assignmentId,
      school_id: schoolId,
      student_id: studentId,
      student_name: studentName,
      student_class: studentClass,
      status: 'in_progress',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function saveAnswersToDb(submissionId: string, answers: StudentAnswer[]) {
  const { error } = await supabase
    .from('assignment_submissions')
    .update({ answers: answers as any })
    .eq('id', submissionId);
  if (error) throw error;
}

export async function submitAssignment(
  submissionId: string,
  answers: StudentAnswer[],
  questions: AssignmentQuestion[],
  dueDate: string,
  allowLate: boolean,
  latePenalty: number
) {
  const now = new Date();
  const isLate = new Date(dueDate) < now;

  // Auto-grade objectives AND fill-in-the-gap
  let autoScore = 0;
  for (const q of questions) {
    if (q.correct_answer) {
      const studentAnswer = answers.find(a => a.questionId === q.id);
      if (!studentAnswer?.answer) continue;

      if (q.question_type === 'objective') {
        if (studentAnswer.answer === q.correct_answer) {
          autoScore += q.marks;
        }
      } else if (q.question_type === 'fill_in_gap') {
        if (studentAnswer.answer.trim().toLowerCase() === q.correct_answer.trim().toLowerCase()) {
          autoScore += q.marks;
        }
      }
    }
  }

  const hasTheory = questions.some(q => q.question_type === 'theory');
  let totalScore: number | null = null;
  if (!hasTheory) {
    totalScore = autoScore;
    if (isLate && latePenalty > 0) {
      totalScore = Math.max(0, totalScore - (totalScore * latePenalty / 100));
    }
  }

  const { error } = await supabase
    .from('assignment_submissions')
    .update({
      answers: answers as any,
      submitted_at: now.toISOString(),
      is_late: isLate,
      auto_score: autoScore,
      total_score: totalScore,
      status: hasTheory ? 'submitted' : 'graded',
    })
    .eq('id', submissionId);

  if (error) throw error;
}

export async function gradeSubmission(
  submissionId: string,
  manualScore: number,
  autoScore: number,
  feedback: string,
  gradedBy: string,
  gradedByName: string,
  isLate: boolean,
  latePenalty: number
) {
  let totalScore = autoScore + manualScore;
  if (isLate && latePenalty > 0) {
    totalScore = Math.max(0, totalScore - (totalScore * latePenalty / 100));
  }

  const { error } = await supabase
    .from('assignment_submissions')
    .update({
      manual_score: manualScore,
      total_score: totalScore,
      feedback,
      status: 'graded',
      graded_by: gradedBy,
      graded_by_name: gradedByName,
      graded_at: new Date().toISOString(),
    })
    .eq('id', submissionId);

  if (error) throw error;
}
