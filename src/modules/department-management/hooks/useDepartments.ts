import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Department {
  id: string;
  school_id: string;
  name: string;
  description: string | null;
  hod_user_id: string | null;
  hod_name: string | null;
  color: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DepartmentMember {
  id: string;
  department_id: string;
  user_id: string;
  staff_name: string;
  role_in_department: string;
  designation: string | null;
  joined_at: string;
  school_id: string;
}

export interface StaffOption {
  user_id: string;
  name: string;
  designation: string | null;
  department: string | null;
}

export function useDepartments(schoolId: string | null) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [members, setMembers] = useState<Record<string, DepartmentMember[]>>({});
  const [staffOptions, setStaffOptions] = useState<StaffOption[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchDepartments = useCallback(async () => {
    if (!schoolId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("departments")
      .select("*")
      .eq("school_id", schoolId)
      .order("name");
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setDepartments((data as Department[]) || []);
    }
    setLoading(false);
  }, [schoolId, toast]);

  const fetchMembers = useCallback(async (deptId: string) => {
    const { data, error } = await supabase
      .from("department_members")
      .select("*")
      .eq("department_id", deptId)
      .order("staff_name");
    if (!error && data) {
      setMembers((prev) => ({ ...prev, [deptId]: data as DepartmentMember[] }));
    }
  }, []);

  const fetchAllMembers = useCallback(async () => {
    if (!schoolId) return;
    const { data, error } = await supabase
      .from("department_members")
      .select("*")
      .eq("school_id", schoolId)
      .order("staff_name");
    if (!error && data) {
      const grouped: Record<string, DepartmentMember[]> = {};
      (data as DepartmentMember[]).forEach((m) => {
        if (!grouped[m.department_id]) grouped[m.department_id] = [];
        grouped[m.department_id].push(m);
      });
      setMembers(grouped);
    }
  }, [schoolId]);

  const fetchStaff = useCallback(async () => {
    if (!schoolId) return;
    const { data, error } = await supabase
      .from("staff_profiles")
      .select("user_id, first_name, surname, designation, department")
      .eq("school_id", schoolId);
    if (!error && data) {
      setStaffOptions(
        data.map((s: any) => ({
          user_id: s.user_id,
          name: `${s.first_name} ${s.surname}`,
          designation: s.designation,
          department: s.department,
        }))
      );
    }
  }, [schoolId]);

  const createDepartment = async (name: string, description: string, color: string) => {
    if (!schoolId) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("departments").insert({
      school_id: schoolId,
      name,
      description: description || null,
      color,
      created_by: user.id,
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Department Created", description: `${name} has been created.` });
      fetchDepartments();
    }
  };

  const updateDepartment = async (id: string, updates: Partial<Department>) => {
    const { error } = await supabase.from("departments").update(updates).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Updated", description: "Department updated." });
      fetchDepartments();
    }
  };

  const deleteDepartment = async (id: string) => {
    const { error } = await supabase.from("departments").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Deleted", description: "Department deleted." });
      fetchDepartments();
    }
  };

  const assignHOD = async (deptId: string, userId: string, hodName: string) => {
    const { error } = await supabase
      .from("departments")
      .update({ hod_user_id: userId, hod_name: hodName })
      .eq("id", deptId);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "HOD Assigned", description: `${hodName} is now Head of Department.` });
      fetchDepartments();
    }
  };

  const removeHOD = async (deptId: string) => {
    const { error } = await supabase
      .from("departments")
      .update({ hod_user_id: null, hod_name: null })
      .eq("id", deptId);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "HOD Removed" });
      fetchDepartments();
    }
  };

  const addMember = async (deptId: string, userId: string, staffName: string, designation?: string) => {
    if (!schoolId) return;
    const { error } = await supabase.from("department_members").insert({
      department_id: deptId,
      user_id: userId,
      staff_name: staffName,
      designation: designation || null,
      school_id: schoolId,
    });
    if (error) {
      if (error.code === "23505") {
        toast({ title: "Already Added", description: `${staffName} is already in this department.`, variant: "destructive" });
      } else {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      }
    } else {
      toast({ title: "Member Added", description: `${staffName} added to department.` });
      fetchMembers(deptId);
    }
  };

  const removeMember = async (memberId: string, deptId: string) => {
    const { error } = await supabase.from("department_members").delete().eq("id", memberId);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Member Removed" });
      fetchMembers(deptId);
    }
  };

  const updateMemberRole = async (memberId: string, deptId: string, role: string) => {
    const { error } = await supabase
      .from("department_members")
      .update({ role_in_department: role })
      .eq("id", memberId);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      fetchMembers(deptId);
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchAllMembers();
    fetchStaff();
  }, [fetchDepartments, fetchAllMembers, fetchStaff]);

  // Realtime subscriptions
  useEffect(() => {
    if (!schoolId) return;
    const channel = supabase
      .channel("departments-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "departments", filter: `school_id=eq.${schoolId}` }, () => {
        fetchDepartments();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "department_members", filter: `school_id=eq.${schoolId}` }, () => {
        fetchAllMembers();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [schoolId, fetchDepartments, fetchAllMembers]);

  return {
    departments,
    members,
    staffOptions,
    loading,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    assignHOD,
    removeHOD,
    addMember,
    removeMember,
    updateMemberRole,
    fetchMembers,
    refetch: fetchDepartments,
  };
}
