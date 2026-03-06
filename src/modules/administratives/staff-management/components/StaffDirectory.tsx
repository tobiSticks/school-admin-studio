import { useState, useEffect } from "react";
import { Search, User, Phone, Mail, Building2, Briefcase, Users, CalendarDays, IdCard, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface StaffProfile {
  id: string;
  user_id: string;
  first_name: string;
  middle_name: string | null;
  surname: string;
  gender: string | null;
  phone: string | null;
  personal_email: string | null;
  department: string | null;
  designation: string | null;
  employment_type: string | null;
  staff_id_number: string | null;
  photo_url: string | null;
  date_of_employment: string | null;
  highest_qualification: string | null;
  institution: string | null;
  course_of_study: string | null;
  state_of_origin: string | null;
  lga: string | null;
  marital_status: string | null;
  nok_name: string | null;
  nok_relationship: string | null;
  nok_phone: string | null;
  residential_address: string | null;
  religion: string | null;
  bank_name: string | null;
  salary_grade: string | null;
}

export default function StaffDirectory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStaff, setSelectedStaff] = useState<StaffProfile | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const schoolId = await supabase.rpc('get_user_school_id', { _user_id: userData.user.id });
      if (!schoolId.data) return;

      const { data, error } = await supabase
        .from('staff_profiles')
        .select('*')
        .eq('school_id', schoolId.data);

      if (error) throw error;
      setStaff(data || []);
    } catch (err: any) {
      toast({ title: "Error loading staff", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const filteredStaff = staff.filter(s => {
    const fullName = `${s.surname} ${s.first_name} ${s.middle_name || ''}`.toLowerCase();
    const q = searchQuery.toLowerCase();
    return fullName.includes(q) || (s.department || '').toLowerCase().includes(q) || (s.designation || '').toLowerCase().includes(q);
  });

  const getInitials = (s: StaffProfile) => `${s.first_name[0] || ''}${s.surname[0] || ''}`.toUpperCase();
  const getFullName = (s: StaffProfile) => `${s.surname} ${s.first_name}${s.middle_name ? ' ' + s.middle_name : ''}`;

  const formatEmploymentType = (t: string | null) => {
    if (!t) return 'N/A';
    return t.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  const uniqueDepts = new Set(staff.map(s => s.department).filter(Boolean));

  if (loading) {
    return <div className="flex items-center justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-6 text-center"><Users className="h-8 w-8 mx-auto text-primary mb-2" /><p className="text-2xl font-bold">{staff.length}</p><p className="text-sm text-muted-foreground">Total Staff</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><Briefcase className="h-8 w-8 mx-auto text-primary mb-2" /><p className="text-2xl font-bold">{staff.filter(s => s.employment_type === 'full_time').length}</p><p className="text-sm text-muted-foreground">Full-Time</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><CalendarDays className="h-8 w-8 mx-auto text-primary mb-2" /><p className="text-2xl font-bold">{staff.filter(s => s.employment_type === 'part_time').length}</p><p className="text-sm text-muted-foreground">Part-Time</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><Building2 className="h-8 w-8 mx-auto text-primary mb-2" /><p className="text-2xl font-bold">{uniqueDepts.size}</p><p className="text-sm text-muted-foreground">Departments</p></CardContent></Card>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input type="text" placeholder="Search staff by name, department, or designation..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 h-12" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStaff.map((s) => (
          <Card key={s.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedStaff(s)}>
            <CardHeader className="flex flex-row items-center gap-4 pb-3">
              <Avatar className="h-16 w-16">
                <AvatarImage src={s.photo_url || ''} />
                <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">{getInitials(s)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <CardTitle className="text-lg truncate">{getFullName(s)}</CardTitle>
                <p className="text-sm text-muted-foreground truncate">{s.designation || 'No designation'}</p>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-sm"><Building2 className="h-4 w-4 text-muted-foreground flex-shrink-0" /><span className="truncate">{s.department || 'Unassigned'}</span></div>
              {s.staff_id_number && <div className="flex items-center gap-2 text-sm"><IdCard className="h-4 w-4 text-muted-foreground flex-shrink-0" /><span className="truncate">{s.staff_id_number}</span></div>}
              {s.phone && <div className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" /><span className="truncate">{s.phone}</span></div>}
              <div className="flex items-center gap-2 justify-between">
                <Badge variant="default">Active</Badge>
                <Badge variant="outline">{formatEmploymentType(s.employment_type)}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detail Panel */}
      {selectedStaff && (
        <Card className="border-primary">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={selectedStaff.photo_url || ''} />
                  <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-semibold">{getInitials(selectedStaff)}</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-2xl">{getFullName(selectedStaff)}</CardTitle>
                  <p className="text-muted-foreground">{selectedStaff.designation || 'No designation'}</p>
                  {selectedStaff.staff_id_number && <p className="text-sm text-muted-foreground">Staff ID: {selectedStaff.staff_id_number}</p>}
                </div>
              </div>
              <Button variant="outline" size="icon" onClick={() => setSelectedStaff(null)}><X className="h-4 w-4" /></Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground mb-2">Contact Information</h3>
                  <div className="space-y-2 text-sm">
                    {selectedStaff.phone && <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" />{selectedStaff.phone}</div>}
                    {selectedStaff.personal_email && <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" />{selectedStaff.personal_email}</div>}
                    {selectedStaff.residential_address && <p>{selectedStaff.residential_address}</p>}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground mb-2">Employment Details</h3>
                  <div className="space-y-1 text-sm">
                    <p><span className="text-muted-foreground">Department:</span> {selectedStaff.department || 'N/A'}</p>
                    <p><span className="text-muted-foreground">Type:</span> {formatEmploymentType(selectedStaff.employment_type)}</p>
                    {selectedStaff.date_of_employment && <p><span className="text-muted-foreground">Employed:</span> {new Date(selectedStaff.date_of_employment).toLocaleDateString()}</p>}
                    {selectedStaff.salary_grade && <p><span className="text-muted-foreground">Grade:</span> {selectedStaff.salary_grade}</p>}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground mb-2">Personal Info</h3>
                  <div className="space-y-1 text-sm">
                    {selectedStaff.gender && <p><span className="text-muted-foreground">Gender:</span> {selectedStaff.gender}</p>}
                    {selectedStaff.marital_status && <p><span className="text-muted-foreground">Marital Status:</span> {selectedStaff.marital_status}</p>}
                    {selectedStaff.state_of_origin && <p><span className="text-muted-foreground">State:</span> {selectedStaff.state_of_origin}</p>}
                    {selectedStaff.lga && <p><span className="text-muted-foreground">LGA:</span> {selectedStaff.lga}</p>}
                    {selectedStaff.religion && <p><span className="text-muted-foreground">Religion:</span> {selectedStaff.religion}</p>}
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground mb-2">Qualifications</h3>
                  <div className="space-y-1 text-sm">
                    {selectedStaff.highest_qualification && <p><span className="text-muted-foreground">Qualification:</span> {selectedStaff.highest_qualification}</p>}
                    {selectedStaff.institution && <p><span className="text-muted-foreground">Institution:</span> {selectedStaff.institution}</p>}
                    {selectedStaff.course_of_study && <p><span className="text-muted-foreground">Course:</span> {selectedStaff.course_of_study}</p>}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground mb-2">Next of Kin</h3>
                  <div className="space-y-1 text-sm">
                    {selectedStaff.nok_name && <p><span className="text-muted-foreground">Name:</span> {selectedStaff.nok_name}</p>}
                    {selectedStaff.nok_relationship && <p><span className="text-muted-foreground">Relationship:</span> {selectedStaff.nok_relationship}</p>}
                    {selectedStaff.nok_phone && <p><span className="text-muted-foreground">Phone:</span> {selectedStaff.nok_phone}</p>}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground mb-2">Banking</h3>
                  <div className="space-y-1 text-sm">
                    {selectedStaff.bank_name && <p><span className="text-muted-foreground">Bank:</span> {selectedStaff.bank_name}</p>}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {filteredStaff.length === 0 && !loading && (
        <div className="text-center py-12">
          <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">{staff.length === 0 ? "No staff profiles found. Add staff via the User Management module." : "No staff members found matching your search."}</p>
        </div>
      )}
    </div>
  );
}
