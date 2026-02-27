import { useState, useEffect } from "react";
import { Building2, Search, Users, Crown, LayoutGrid, List } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDepartments } from "../hooks/useDepartments";
import { CreateDepartmentDialog } from "../components/CreateDepartmentDialog";
import { DepartmentCard } from "../components/DepartmentCard";
import { supabase } from "@/integrations/supabase/client";

export default function DepartmentManagement() {
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");

  useEffect(() => {
    const getSchoolId = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.rpc("get_user_school_id", { _user_id: user.id });
      if (data) setSchoolId(data);
    };
    getSchoolId();
  }, []);

  const {
    departments, members, staffOptions, loading,
    createDepartment, deleteDepartment, assignHOD, removeHOD,
    addMember, removeMember,
  } = useDepartments(schoolId);

  const filtered = departments.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.hod_name?.toLowerCase().includes(search.toLowerCase()) ||
      d.description?.toLowerCase().includes(search.toLowerCase())
  );

  const totalStaff = Object.values(members).reduce((sum, m) => sum + m.length, 0);
  const deptWithHod = departments.filter((d) => d.hod_user_id).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center">
              <Building2 className="h-5 w-5 text-primary-foreground" />
            </div>
            Department Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Organize staff into departments, assign HODs, and manage groupings
          </p>
        </div>
        <CreateDepartmentDialog onCreate={createDepartment} />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border rounded-xl p-4 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{departments.length}</p>
            <p className="text-sm text-muted-foreground">Total Departments</p>
          </div>
        </div>
        <div className="bg-card border rounded-xl p-4 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <Crown className="h-6 w-6 text-amber-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{deptWithHod}</p>
            <p className="text-sm text-muted-foreground">HODs Assigned</p>
          </div>
        </div>
        <div className="bg-card border rounded-xl p-4 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <Users className="h-6 w-6 text-emerald-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{totalStaff}</p>
            <p className="text-sm text-muted-foreground">Staff Assigned</p>
          </div>
        </div>
      </div>

      {/* Search & View Toggle */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search departments, HODs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex border rounded-lg overflow-hidden">
          <Button
            variant={view === "grid" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setView("grid")}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={view === "list" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setView("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Department Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <Building2 className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-1">
            {departments.length === 0 ? "No Departments Yet" : "No Results Found"}
          </h3>
          <p className="text-muted-foreground text-sm">
            {departments.length === 0
              ? "Create your first department to start organizing staff."
              : "Try a different search term."}
          </p>
        </div>
      ) : (
        <div
          className={
            view === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
              : "space-y-4"
          }
        >
          {filtered.map((dept) => (
            <DepartmentCard
              key={dept.id}
              department={dept}
              members={members[dept.id] || []}
              staffOptions={staffOptions}
              onDelete={deleteDepartment}
              onAssignHOD={assignHOD}
              onRemoveHOD={removeHOD}
              onAddMember={addMember}
              onRemoveMember={removeMember}
            />
          ))}
        </div>
      )}
    </div>
  );
}
