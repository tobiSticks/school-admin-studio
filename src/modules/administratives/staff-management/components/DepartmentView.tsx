import { useState, useEffect } from "react";
import { Building2, Users, Crown, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Department {
  id: string;
  name: string;
  description: string | null;
  hod_name: string | null;
  hod_user_id: string | null;
  color: string | null;
  is_active: boolean;
}

interface DeptMember {
  id: string;
  department_id: string;
  staff_name: string;
  user_id: string;
  designation: string | null;
  role_in_department: string | null;
}

export default function DepartmentView() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [members, setMembers] = useState<DeptMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data: sid } = await supabase.rpc('get_user_school_id', { _user_id: userData.user.id });
      if (!sid) return;

      const [deptRes, memRes] = await Promise.all([
        supabase.from('departments').select('*').eq('school_id', sid).eq('is_active', true),
        supabase.from('department_members').select('*').eq('school_id', sid),
      ]);

      if (deptRes.error) throw deptRes.error;
      if (memRes.error) throw memRes.error;

      setDepartments(deptRes.data || []);
      setMembers(memRes.data || []);
    } catch (err: any) {
      toast({ title: "Error loading departments", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const filtered = departments.filter(d => {
    const q = searchQuery.toLowerCase();
    const deptMembers = members.filter(m => m.department_id === d.id);
    return d.name.toLowerCase().includes(q) || (d.hod_name || '').toLowerCase().includes(q) || deptMembers.some(m => m.staff_name.toLowerCase().includes(q));
  });

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

  if (loading) {
    return <div className="flex items-center justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input type="text" placeholder="Search departments by name, HOD, or staff members..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 h-12" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((dept) => {
          const deptMembers = members.filter(m => m.department_id === dept.id);
          return (
            <Card key={dept.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg text-white" style={{ backgroundColor: dept.color || 'hsl(var(--primary))' }}>
                    <Building2 className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xl font-bold">{dept.name}</p>
                    <p className="text-sm text-muted-foreground font-normal">{deptMembers.length} staff member{deptMembers.length !== 1 ? 's' : ''}</p>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {dept.description && <p className="text-sm text-muted-foreground">{dept.description}</p>}
                {dept.hod_name ? (
                  <div className="p-4 bg-accent rounded-lg">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary text-primary-foreground">{getInitials(dept.hod_name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2"><Crown className="h-4 w-4 text-yellow-500" /><p className="font-semibold">Head of Department</p></div>
                        <p className="text-sm text-muted-foreground">{dept.hod_name}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-muted rounded-lg text-center"><p className="text-sm text-muted-foreground">No HOD appointed</p></div>
                )}

                {deptMembers.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3"><Users className="h-4 w-4 text-muted-foreground" /><p className="text-sm font-semibold">Staff Members</p></div>
                    <div className="space-y-2">
                      {deptMembers.map((m) => (
                        <div key={m.id} className="flex items-center gap-3 p-2 hover:bg-accent rounded-lg transition-colors">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">{getInitials(m.staff_name)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{m.staff_name}</p>
                            <p className="text-xs text-muted-foreground truncate">{m.designation || m.role_in_department || 'Member'}</p>
                          </div>
                          {dept.hod_user_id === m.user_id && <Badge variant="outline" className="text-xs">HOD</Badge>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && !loading && (
        <div className="text-center py-12"><Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" /><p className="text-muted-foreground">{departments.length === 0 ? "No departments found. Create departments via the Departments module." : "No departments found matching your search."}</p></div>
      )}
    </div>
  );
}
