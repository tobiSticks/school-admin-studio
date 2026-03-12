import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { GCCourse, GCCoursework, GCAnnouncement, GCMaterial, GCStudent, GCSubmission } from '../types';

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export function useGoogleClassroomDB(schoolId: string | null) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<GCCourse[]>([]);
  const [coursework, setCoursework] = useState<GCCoursework[]>([]);
  const [announcements, setAnnouncements] = useState<GCAnnouncement[]>([]);
  const [materials, setMaterials] = useState<GCMaterial[]>([]);
  const [students, setStudents] = useState<GCStudent[]>([]);
  const [submissions, setSubmissions] = useState<GCSubmission[]>([]);

  const fetchAll = useCallback(async () => {
    if (!schoolId) return;
    setLoading(true);
    try {
      const [cRes, cwRes, aRes, mRes, sRes, subRes] = await Promise.all([
        supabase.from('gc_courses').select('*').eq('school_id', schoolId).order('created_at', { ascending: false }),
        supabase.from('gc_coursework').select('*').eq('school_id', schoolId).order('created_at', { ascending: false }),
        supabase.from('gc_announcements').select('*').eq('school_id', schoolId).order('created_at', { ascending: false }),
        supabase.from('gc_materials').select('*').eq('school_id', schoolId).order('created_at', { ascending: false }),
        supabase.from('gc_students').select('*').eq('school_id', schoolId).order('created_at', { ascending: false }),
        supabase.from('gc_submissions').select('*').eq('school_id', schoolId).order('created_at', { ascending: false }),
      ]);
      if (cRes.data) setCourses(cRes.data as unknown as GCCourse[]);
      if (cwRes.data) setCoursework(cwRes.data as unknown as GCCoursework[]);
      if (aRes.data) setAnnouncements(aRes.data as unknown as GCAnnouncement[]);
      if (mRes.data) setMaterials(mRes.data as unknown as GCMaterial[]);
      if (sRes.data) setStudents(sRes.data as unknown as GCStudent[]);
      if (subRes.data) setSubmissions(subRes.data as unknown as GCSubmission[]);
    } catch (err) {
      console.error('Failed to fetch classroom data', err);
    } finally {
      setLoading(false);
    }
  }, [schoolId]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Realtime on submissions
  useEffect(() => {
    if (!schoolId) return;
    const channel = supabase
      .channel('gc-submissions-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gc_submissions', filter: `school_id=eq.${schoolId}` }, () => {
        supabase.from('gc_submissions').select('*').eq('school_id', schoolId).order('created_at', { ascending: false })
          .then(({ data }) => { if (data) setSubmissions(data as unknown as GCSubmission[]); });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [schoolId]);

  // --- COURSES ---
  const createCourse = async (data: { name: string; section?: string; description?: string; room?: string }) => {
    if (!schoolId) return;
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;
    const { error } = await supabase.from('gc_courses').insert({
      school_id: schoolId,
      created_by: user.user.id,
      name: data.name,
      section: data.section || '',
      description: data.description || '',
      room: data.room || '',
      enrollment_code: generateCode(),
    } as any);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Class created' });
    fetchAll();
  };

  const updateCourse = async (id: string, updates: Partial<GCCourse>) => {
    const { error } = await supabase.from('gc_courses').update(updates as any).eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    fetchAll();
  };

  const archiveCourse = async (id: string) => {
    await updateCourse(id, { course_state: 'archived' } as any);
    toast({ title: 'Class archived' });
  };

  const deleteCourse = async (id: string) => {
    const { error } = await supabase.from('gc_courses').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Class deleted' });
    fetchAll();
  };

  // --- COURSEWORK ---
  const createCoursework = async (data: { course_id: string; title: string; description?: string; max_points?: number; work_type?: string; state?: string; due_date?: string }) => {
    if (!schoolId) return;
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;
    const { error } = await supabase.from('gc_coursework').insert({
      school_id: schoolId,
      course_id: data.course_id,
      title: data.title,
      description: data.description || '',
      max_points: data.max_points || 100,
      work_type: data.work_type || 'assignment',
      state: data.state || 'draft',
      due_date: data.due_date || null,
      created_by: user.user.id,
    } as any);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Assignment created' });
    fetchAll();
  };

  const updateCoursework = async (id: string, updates: Partial<GCCoursework>) => {
    const { error } = await supabase.from('gc_coursework').update(updates as any).eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    fetchAll();
  };

  const deleteCoursework = async (id: string) => {
    const { error } = await supabase.from('gc_coursework').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Assignment deleted' });
    fetchAll();
  };

  // --- ANNOUNCEMENTS ---
  const createAnnouncement = async (data: { course_id: string; text: string }) => {
    if (!schoolId) return;
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;
    const profile = await supabase.from('profiles').select('full_name').eq('user_id', user.user.id).single();
    const { error } = await supabase.from('gc_announcements').insert({
      school_id: schoolId,
      course_id: data.course_id,
      text: data.text,
      creator_user_id: user.user.id,
      creator_name: profile.data?.full_name || user.user.email || '',
    } as any);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Announcement posted' });
    fetchAll();
  };

  const deleteAnnouncement = async (id: string) => {
    const { error } = await supabase.from('gc_announcements').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Announcement deleted' });
    fetchAll();
  };

  // --- MATERIALS ---
  const createMaterial = async (data: { course_id: string; title: string; description?: string; material_type?: string; material_url?: string }) => {
    if (!schoolId) return;
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;
    const { error } = await supabase.from('gc_materials').insert({
      school_id: schoolId,
      course_id: data.course_id,
      title: data.title,
      description: data.description || '',
      material_type: data.material_type || 'link',
      material_url: data.material_url || '',
      created_by: user.user.id,
    } as any);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Material added' });
    fetchAll();
  };

  const deleteMaterial = async (id: string) => {
    const { error } = await supabase.from('gc_materials').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Material deleted' });
    fetchAll();
  };

  // --- STUDENTS ---
  const addStudent = async (data: { course_id: string; student_name: string; student_email?: string }) => {
    if (!schoolId) return;
    const { error } = await supabase.from('gc_students').insert({
      school_id: schoolId,
      course_id: data.course_id,
      student_name: data.student_name,
      student_email: data.student_email || '',
    } as any);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    // Update student count
    const count = students.filter(s => s.course_id === data.course_id).length + 1;
    await supabase.from('gc_courses').update({ student_count: count } as any).eq('id', data.course_id);
    toast({ title: 'Student added' });
    fetchAll();
  };

  const addStudentsBulk = async (courseId: string, studentsData: { name: string; email: string }[]) => {
    if (!schoolId) return;
    const rows = studentsData.map(s => ({
      school_id: schoolId,
      course_id: courseId,
      student_name: s.name,
      student_email: s.email,
    }));
    const { error } = await supabase.from('gc_students').insert(rows as any);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    const count = students.filter(s => s.course_id === courseId).length + studentsData.length;
    await supabase.from('gc_courses').update({ student_count: count } as any).eq('id', courseId);
    toast({ title: `${studentsData.length} students added` });
    fetchAll();
  };

  const removeStudent = async (id: string, courseId: string) => {
    const { error } = await supabase.from('gc_students').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    const count = Math.max(0, students.filter(s => s.course_id === courseId).length - 1);
    await supabase.from('gc_courses').update({ student_count: count } as any).eq('id', courseId);
    fetchAll();
  };

  // --- SUBMISSIONS ---
  const gradeSubmission = async (id: string, grade: number, feedback?: string) => {
    const { error } = await supabase.from('gc_submissions').update({
      assigned_grade: grade,
      feedback: feedback || '',
      state: 'graded',
      graded_at: new Date().toISOString(),
    } as any).eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Submission graded' });
    fetchAll();
  };

  const returnSubmission = async (id: string) => {
    const { error } = await supabase.from('gc_submissions').update({ state: 'returned' } as any).eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    fetchAll();
  };

  // Stats
  const stats = {
    totalCourses: courses.filter(c => c.course_state === 'active').length,
    totalStudents: students.length,
    totalCoursework: coursework.filter(cw => cw.state !== 'deleted').length,
    pendingSubmissions: submissions.filter(s => s.state === 'turned_in').length,
    totalAnnouncements: announcements.filter(a => a.state !== 'deleted').length,
  };

  return {
    loading,
    courses,
    coursework,
    announcements,
    materials,
    students,
    submissions,
    stats,
    fetchAll,
    createCourse,
    updateCourse,
    archiveCourse,
    deleteCourse,
    createCoursework,
    updateCoursework,
    deleteCoursework,
    createAnnouncement,
    deleteAnnouncement,
    createMaterial,
    deleteMaterial,
    addStudent,
    addStudentsBulk,
    removeStudent,
    gradeSubmission,
    returnSubmission,
  };
}
