import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSchoolId } from "@/hooks/useSchoolId";
import { useToast } from "@/hooks/use-toast";
import { TimetableEntry, TimetableChangeLog, SchoolLevel, DAYS } from "../types/timetable";

interface UseTimetableParams {
  level: SchoolLevel;
  className: string;
  arm: string;
  term: string;
  academicYear: string;
}

export function useTimetable({ level, className, arm, term, academicYear }: UseTimetableParams) {
  const schoolId = useSchoolId();
  const { toast } = useToast();
  const [entries, setEntries] = useState<TimetableEntry[]>([]);
  const [changeLogs, setChangeLogs] = useState<TimetableChangeLog[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchEntries = useCallback(async () => {
    if (!schoolId || !className) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("timetable_entries")
      .select("*")
      .eq("school_id", schoolId)
      .eq("class_name", className)
      .eq("arm", arm)
      .eq("term", term)
      .eq("academic_year", academicYear);

    if (error) {
      toast({ title: "Error loading timetable", description: error.message, variant: "destructive" });
    } else {
      setEntries((data || []) as unknown as TimetableEntry[]);
    }
    setLoading(false);
  }, [schoolId, className, arm, term, academicYear, toast]);

  const fetchChangeLogs = useCallback(async () => {
    if (!schoolId) return;
    const { data } = await supabase
      .from("timetable_change_log")
      .select("*")
      .eq("school_id", schoolId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (data) setChangeLogs(data as unknown as TimetableChangeLog[]);
  }, [schoolId]);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);
  useEffect(() => { fetchChangeLogs(); }, [fetchChangeLogs]);

  const getEntry = (day: string, periodNumber: number) => {
    return entries.find(e => e.day_of_week === day && e.period_number === periodNumber);
  };

  const upsertEntry = async (entry: Partial<TimetableEntry> & { day_of_week: string; period_number: number }) => {
    if (!schoolId) return;
    const existing = getEntry(entry.day_of_week, entry.period_number);

    const row = {
      school_id: schoolId,
      class_name: className,
      arm,
      level,
      day_of_week: entry.day_of_week,
      period_number: entry.period_number,
      start_time: entry.start_time || "",
      end_time: entry.end_time || "",
      subject: entry.subject || null,
      teacher_name: entry.teacher_name || null,
      classroom: entry.classroom || null,
      term,
      academic_year: academicYear,
      is_break: entry.is_break || false,
      break_label: entry.break_label || null,
    };

    let result;
    if (existing) {
      result = await supabase.from("timetable_entries").update(row).eq("id", existing.id).select().single();
    } else {
      result = await supabase.from("timetable_entries").insert(row).select().single();
    }

    if (result.error) {
      toast({ title: "Error saving entry", description: result.error.message, variant: "destructive" });
      return;
    }

    await supabase.from("timetable_change_log").insert({
      school_id: schoolId,
      entry_id: result.data?.id,
      change_type: existing ? "edit" : "create",
      previous_data: existing ? JSON.parse(JSON.stringify(existing)) : null,
      new_data: JSON.parse(JSON.stringify(row)),
    } as any);

    await fetchEntries();
    await fetchChangeLogs();
    toast({ title: "Timetable updated" });
  };

  const checkConflict = async (teacherName: string, dayOfWeek: string, periodNumber: number): Promise<string | null> => {
    if (!schoolId || !teacherName) return null;
    const { data } = await supabase
      .from("timetable_entries")
      .select("class_name, arm")
      .eq("school_id", schoolId)
      .eq("teacher_name", teacherName)
      .eq("day_of_week", dayOfWeek)
      .eq("period_number", periodNumber)
      .eq("term", term)
      .eq("academic_year", academicYear)
      .neq("class_name", className);

    if (data && data.length > 0) {
      return `${teacherName} is already assigned to ${data[0].class_name} ${data[0].arm} at this time`;
    }
    return null;
  };

  const batchInsertEntries = async (newEntries: Omit<TimetableEntry, "id" | "created_at" | "updated_at">[]) => {
    if (!schoolId) return;

    // Delete existing entries for this class/arm/term/year first
    await supabase
      .from("timetable_entries")
      .delete()
      .eq("school_id", schoolId)
      .eq("class_name", className)
      .eq("arm", arm)
      .eq("term", term)
      .eq("academic_year", academicYear);

    const rows = newEntries.map(e => ({ ...e, school_id: schoolId }));
    const { error } = await supabase.from("timetable_entries").insert(rows);

    if (error) {
      toast({ title: "Error generating timetable", description: error.message, variant: "destructive" });
      return false;
    }

    await supabase.from("timetable_change_log").insert({
      school_id: schoolId,
      change_type: "auto-generate",
      new_data: { class_name: className, arm, level, term, academic_year: academicYear },
    } as any);

    await fetchEntries();
    await fetchChangeLogs();
    return true;
  };

  const copyToArm = async (targetArm: string) => {
    if (!schoolId || entries.length === 0) return;

    // Delete existing entries for target arm
    await supabase
      .from("timetable_entries")
      .delete()
      .eq("school_id", schoolId)
      .eq("class_name", className)
      .eq("arm", targetArm)
      .eq("term", term)
      .eq("academic_year", academicYear);

    const newEntries = entries.map(e => ({
      school_id: schoolId,
      class_name: e.class_name,
      arm: targetArm,
      level: e.level,
      day_of_week: e.day_of_week,
      period_number: e.period_number,
      start_time: e.start_time,
      end_time: e.end_time,
      subject: e.subject,
      teacher_name: null, // Don't copy teacher assignments
      classroom: e.classroom,
      term: e.term,
      academic_year: e.academic_year,
      is_break: e.is_break,
      break_label: e.break_label,
    }));

    const { error } = await supabase.from("timetable_entries").insert(newEntries);

    if (error) {
      toast({ title: "Error copying timetable", description: error.message, variant: "destructive" });
      return;
    }

    await supabase.from("timetable_change_log").insert({
      school_id: schoolId,
      change_type: "copy",
      new_data: { class_name: className, from_arm: arm, to_arm: targetArm, term, academic_year: academicYear },
    } as any);

    await fetchChangeLogs();
    toast({ title: "Timetable Copied", description: `Copied to Arm ${targetArm} (without teacher assignments).` });
  };

  const deleteEntry = async (entryId: string) => {
    if (!schoolId) return;
    const existing = entries.find(e => e.id === entryId);

    await supabase.from("timetable_change_log").insert({
      school_id: schoolId,
      entry_id: entryId,
      change_type: "delete",
      previous_data: existing ? JSON.parse(JSON.stringify(existing)) : null,
    } as any);

    await supabase.from("timetable_entries").delete().eq("id", entryId);
    await fetchEntries();
    await fetchChangeLogs();
  };

  const revertChange = async (log: TimetableChangeLog) => {
    if (!schoolId || !log.previous_data) return;
    const prev = log.previous_data as unknown as TimetableEntry;

    if (log.entry_id) {
      await supabase.from("timetable_entries").update({
        subject: prev.subject,
        teacher_name: prev.teacher_name,
        classroom: prev.classroom,
      }).eq("id", log.entry_id);
    }

    await supabase.from("timetable_change_log").insert({
      school_id: schoolId,
      entry_id: log.entry_id,
      change_type: "revert",
      previous_data: log.new_data,
      new_data: log.previous_data,
    } as any);

    await fetchEntries();
    await fetchChangeLogs();
    toast({ title: "Change reverted" });
  };

  return {
    entries,
    changeLogs,
    loading,
    getEntry,
    upsertEntry,
    checkConflict,
    batchInsertEntries,
    copyToArm,
    deleteEntry,
    revertChange,
    refreshEntries: fetchEntries,
  };
}
