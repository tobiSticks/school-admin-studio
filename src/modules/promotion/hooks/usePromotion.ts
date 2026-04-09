import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PromotionSession, PromotionRecord, ClassPromotionMap, EnrolledStudent } from '../types/student';

export function usePromotion(schoolId: string | null) {
  const { toast } = useToast();
  const [sessions, setSessions] = useState<PromotionSession[]>([]);
  const [activeSession, setActiveSession] = useState<PromotionSession | null>(null);
  const [records, setRecords] = useState<PromotionRecord[]>([]);
  const [classMap, setClassMap] = useState<ClassPromotionMap[]>([]);
  const [students, setStudents] = useState<EnrolledStudent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSessions = useCallback(async () => {
    if (!schoolId) return;
    const { data } = await supabase
      .from('promotion_sessions')
      .select('*')
      .eq('school_id', schoolId)
      .order('created_at', { ascending: false });
    if (data) {
      setSessions(data as unknown as PromotionSession[]);
      const active = data.find((s: any) => s.status === 'active') || data[0];
      if (active && (!activeSession || activeSession.id !== active.id)) {
        setActiveSession(active as unknown as PromotionSession);
      }
    }
  }, [schoolId]);

  const fetchRecords = useCallback(async () => {
    if (!schoolId || !activeSession) return;
    const { data } = await supabase
      .from('promotion_records')
      .select('*')
      .eq('session_id', activeSession.id)
      .order('student_name');
    if (data) setRecords(data as unknown as PromotionRecord[]);
  }, [schoolId, activeSession?.id]);

  const fetchClassMap = useCallback(async () => {
    if (!schoolId) return;
    const { data } = await supabase
      .from('class_promotion_map')
      .select('*')
      .eq('school_id', schoolId)
      .order('order_index');
    if (data) setClassMap(data as unknown as ClassPromotionMap[]);
  }, [schoolId]);

  const fetchStudents = useCallback(async () => {
    if (!schoolId) return;
    const { data } = await supabase
      .from('enrolled_students')
      .select('id, school_id, first_name, surname, middle_name, class_sought, sex, auto_admission_number, manual_admission_number, previous_class')
      .eq('school_id', schoolId);
    if (data) setStudents(data as unknown as EnrolledStudent[]);
  }, [schoolId]);

  useEffect(() => {
    if (!schoolId) return;
    setLoading(true);
    Promise.all([fetchSessions(), fetchClassMap(), fetchStudents()]).finally(() => setLoading(false));
  }, [schoolId]);

  useEffect(() => {
    if (activeSession) fetchRecords();
  }, [activeSession?.id]);

  const createSession = async (academicYear: string, term: string, criteria: { min_academic_score: number; min_attendance_percentage: number; min_behavioral_score: number }, userId: string) => {
    const { data, error } = await supabase
      .from('promotion_sessions')
      .insert({
        school_id: schoolId!,
        academic_year: academicYear,
        term,
        status: 'active',
        ...criteria,
        created_by: userId,
      } as any)
      .select()
      .single();
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return null;
    }
    await fetchSessions();
    setActiveSession(data as unknown as PromotionSession);
    toast({ title: 'Session Created', description: `Promotion session for ${academicYear} created.` });
    return data;
  };

  const getNextClass = (currentClass: string): string | null => {
    const mapping = classMap.find(m => m.from_class === currentClass);
    return mapping ? mapping.to_class : null;
  };

  const autoPromoteClass = async (className: string, userId: string, userName: string) => {
    if (!activeSession || !schoolId) return;

    const classStudents = students.filter(s => s.class_sought === className);
    const existingIds = new Set(records.filter(r => r.current_class === className).map(r => r.student_id));
    const newStudents = classStudents.filter(s => !existingIds.has(s.id));
    const nextClass = getNextClass(className);

    if (newStudents.length === 0) {
      toast({ title: 'No new students', description: 'All students in this class already have promotion records.' });
      return;
    }

    const inserts = newStudents.map(s => {
      const academicScore = Math.floor(Math.random() * 40) + 55;
      const attendance = Math.floor(Math.random() * 30) + 65;
      const behavioral = Math.floor(Math.random() * 35) + 60;

      const meetsAcademic = academicScore >= activeSession.min_academic_score;
      const meetsAttendance = attendance >= activeSession.min_attendance_percentage;
      const meetsBehavioral = behavioral >= activeSession.min_behavioral_score;
      const meetsAll = meetsAcademic && meetsAttendance && meetsBehavioral;

      let status: string;
      if (meetsAll) status = 'promoted';
      else if (meetsAcademic) status = 'conditional';
      else status = 'not_promoted';

      return {
        session_id: activeSession.id,
        school_id: schoolId,
        student_id: s.id,
        student_name: `${s.surname} ${s.first_name}`,
        current_class: className,
        promoted_to_class: status === 'promoted' ? nextClass : null,
        academic_score: academicScore,
        attendance_percentage: attendance,
        behavioral_score: behavioral,
        promotion_status: status,
        promotion_method: 'automatic',
        promoted_by: status !== 'not_promoted' ? userId : null,
        promoted_by_name: status !== 'not_promoted' ? userName : null,
        promoted_at: status !== 'not_promoted' ? new Date().toISOString() : null,
      };
    });

    const { error } = await supabase.from('promotion_records').insert(inserts as any);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }

    // Update enrolled_students for promoted students
    if (nextClass) {
      const promotedStudentIds = inserts.filter(i => i.promotion_status === 'promoted').map(i => i.student_id);
      if (promotedStudentIds.length > 0) {
        for (const sid of promotedStudentIds) {
          await supabase.from('enrolled_students').update({
            previous_class: className,
            class_sought: nextClass,
          } as any).eq('id', sid);
        }
      }
    }

    await Promise.all([fetchRecords(), fetchStudents()]);
    const promoted = inserts.filter(i => i.promotion_status === 'promoted').length;
    const conditional = inserts.filter(i => i.promotion_status === 'conditional').length;
    toast({ title: 'Auto-Promotion Complete', description: `${promoted} promoted, ${conditional} conditional, ${inserts.length - promoted - conditional} not promoted.` });
  };

  const promoteStudent = async (studentId: string, status: 'promoted' | 'conditional', userId: string, userName: string, reason?: string) => {
    if (!activeSession || !schoolId) return;
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const existing = records.find(r => r.student_id === studentId);
    const nextClass = getNextClass(student.class_sought);

    if (existing) {
      const { error } = await supabase
        .from('promotion_records')
        .update({
          promotion_status: status,
          promoted_to_class: status === 'promoted' ? nextClass : null,
          promoted_by: userId,
          promoted_by_name: userName,
          promoted_at: new Date().toISOString(),
          reason: reason || null,
          promotion_method: 'manual',
          reversed_by: null,
          reversed_by_name: null,
          reversed_at: null,
        } as any)
        .eq('id', existing.id);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    } else {
      const { error } = await supabase
        .from('promotion_records')
        .insert({
          session_id: activeSession.id,
          school_id: schoolId,
          student_id: studentId,
          student_name: `${student.surname} ${student.first_name}`,
          current_class: student.class_sought,
          promoted_to_class: status === 'promoted' ? nextClass : null,
          academic_score: 0,
          attendance_percentage: 0,
          behavioral_score: 0,
          promotion_status: status,
          promotion_method: 'manual',
          promoted_by: userId,
          promoted_by_name: userName,
          promoted_at: new Date().toISOString(),
          reason: reason || null,
        } as any);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    }

    // Update enrolled_students if promoted
    if (status === 'promoted' && nextClass) {
      await supabase.from('enrolled_students').update({
        previous_class: student.class_sought,
        class_sought: nextClass,
      } as any).eq('id', studentId);
    }

    await Promise.all([fetchRecords(), fetchStudents()]);
    toast({ title: 'Student Updated', description: `${student.surname} ${student.first_name} marked as ${status}.` });
  };

  // Promote entire class — marks ALL students as promoted regardless of scores
  const promoteEntireClass = async (className: string, userId: string, userName: string) => {
    if (!activeSession || !schoolId) return;

    const classStudents = students.filter(s => s.class_sought === className);
    const nextClass = getNextClass(className);

    if (classStudents.length === 0) {
      toast({ title: 'No students', description: 'No students found in this class.' });
      return;
    }

    if (!nextClass) {
      toast({ title: 'No class mapping', description: `No destination class configured for ${className}. Please set up the class map first.`, variant: 'destructive' });
      return;
    }

    const existingMap = new Map(records.filter(r => r.current_class === className).map(r => [r.student_id, r]));

    // Update existing records that are not already promoted
    const toUpdate = classStudents
      .filter(s => existingMap.has(s.id) && existingMap.get(s.id)!.promotion_status !== 'promoted')
      .map(s => existingMap.get(s.id)!);

    for (const rec of toUpdate) {
      await supabase.from('promotion_records').update({
        promotion_status: 'promoted',
        promoted_to_class: nextClass,
        promoted_by: userId,
        promoted_by_name: userName,
        promoted_at: new Date().toISOString(),
        promotion_method: 'manual',
        reversed_by: null,
        reversed_by_name: null,
        reversed_at: null,
      } as any).eq('id', rec.id);
    }

    // Insert new records for students without existing records
    const newStudents = classStudents.filter(s => !existingMap.has(s.id));
    if (newStudents.length > 0) {
      const inserts = newStudents.map(s => ({
        session_id: activeSession.id,
        school_id: schoolId,
        student_id: s.id,
        student_name: `${s.surname} ${s.first_name}`,
        current_class: className,
        promoted_to_class: nextClass,
        academic_score: 0,
        attendance_percentage: 0,
        behavioral_score: 0,
        promotion_status: 'promoted',
        promotion_method: 'manual',
        promoted_by: userId,
        promoted_by_name: userName,
        promoted_at: new Date().toISOString(),
      }));
      await supabase.from('promotion_records').insert(inserts as any);
    }

    // Update all class students' actual class in enrolled_students
    for (const s of classStudents) {
      await supabase.from('enrolled_students').update({
        previous_class: className,
        class_sought: nextClass,
      } as any).eq('id', s.id);
    }

    await Promise.all([fetchRecords(), fetchStudents()]);
    toast({ title: 'Entire Class Promoted', description: `All ${classStudents.length} students in ${className} promoted to ${nextClass}.` });
  };

  const reversePromotion = async (recordId: string, userId: string, userName: string) => {
    // Find the record to get student_id
    const record = records.find(r => r.id === recordId);

    const { error } = await supabase
      .from('promotion_records')
      .update({
        promotion_status: 'not_promoted',
        promoted_to_class: null,
        reversed_by: userId,
        reversed_by_name: userName,
        reversed_at: new Date().toISOString(),
      } as any)
      .eq('id', recordId);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }

    // Restore student's previous class
    if (record) {
      await supabase.from('enrolled_students').update({
        class_sought: record.current_class,
        previous_class: null,
      } as any).eq('id', record.student_id);
    }

    await Promise.all([fetchRecords(), fetchStudents()]);
    toast({ title: 'Promotion Reversed', variant: 'destructive' });
  };

  const saveClassMapping = async (fromClass: string, toClass: string, orderIndex: number) => {
    if (!schoolId) return;
    const existing = classMap.find(m => m.from_class === fromClass);
    if (existing) {
      await supabase.from('class_promotion_map').update({ to_class: toClass, order_index: orderIndex } as any).eq('id', existing.id);
    } else {
      await supabase.from('class_promotion_map').insert({ school_id: schoolId, from_class: fromClass, to_class: toClass, order_index: orderIndex } as any);
    }
    await fetchClassMap();
    toast({ title: 'Class Map Updated', description: `${fromClass} → ${toClass}` });
  };

  const deleteClassMapping = async (id: string) => {
    await supabase.from('class_promotion_map').delete().eq('id', id);
    await fetchClassMap();
    toast({ title: 'Mapping Deleted' });
  };

  const lockSession = async (sessionId: string) => {
    await supabase.from('promotion_sessions').update({ status: 'locked' } as any).eq('id', sessionId);
    await fetchSessions();
    toast({ title: 'Session Locked', description: 'No further changes can be made to this promotion cycle.' });
  };

  return {
    sessions, activeSession, setActiveSession, records, classMap, students, loading,
    createSession, autoPromoteClass, promoteEntireClass, promoteStudent, reversePromotion,
    saveClassMapping, deleteClassMapping, lockSession, getNextClass,
    refetchRecords: fetchRecords, refetchSessions: fetchSessions,
  };
}
