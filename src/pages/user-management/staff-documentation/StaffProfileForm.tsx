import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NIGERIAN_STATES, type StaffProfile, type StaffUser } from "./types";
import { User, Briefcase, Heart, GraduationCap } from "lucide-react";

interface Props {
  schoolId: string;
  currentUserId: string;
  staffList: StaffUser[];
  editProfile?: StaffProfile | null;
  onSuccess: () => void;
  onAudit: (action: string, entityType: string, entityId?: string, details?: any) => void;
}

const INITIAL = {
  user_id: "", first_name: "", middle_name: "", surname: "",
  gender: "", date_of_birth: "", marital_status: "", phone: "",
  alternate_phone: "", personal_email: "", residential_address: "",
  state_of_origin: "", lga: "", nationality: "Nigerian", religion: "",
  blood_group: "", genotype: "",
  staff_id_number: "", department: "", designation: "",
  employment_type: "full_time", date_of_employment: "", date_of_confirmation: "",
  salary_grade: "", bank_name: "", bank_account_number: "",
  pension_id: "", tax_id: "", nhf_id: "",
  highest_qualification: "", year_of_graduation: "", institution: "",
  course_of_study: "", professional_body: "",
  nok_name: "", nok_relationship: "", nok_phone: "", nok_address: "", nok_email: "",
};

export function StaffProfileForm({ schoolId, currentUserId, staffList, editProfile, onSuccess, onAudit }: Props) {
  const [form, setForm] = useState(() => {
    if (editProfile) {
      const f: any = {};
      for (const key of Object.keys(INITIAL)) {
        f[key] = (editProfile as any)[key] || (INITIAL as any)[key];
      }
      return f;
    }
    return { ...INITIAL };
  });
  const [saving, setSaving] = useState(false);

  const set = (key: string, val: string) => setForm((f: any) => ({ ...f, [key]: val }));

  const handleSave = async () => {
    if (!form.first_name || !form.surname) return;
    setSaving(true);
    try {
      const payload: Record<string, any> = {
        school_id: schoolId,
        user_id: form.user_id || currentUserId,
        created_by: currentUserId,
        first_name: form.first_name,
        surname: form.surname,
      };
      // Add optional fields
      for (const [k, v] of Object.entries(form)) {
        if (k !== "user_id" && v !== "") payload[k] = v || null;
      }

      if (editProfile) {
        const { error } = await supabase.from("staff_profiles").update(payload as any).eq("id", editProfile.id);
        if (error) throw error;
        onAudit("Updated staff profile", "staff_profile", editProfile.id, { name: `${form.surname} ${form.first_name}` });
      } else {
        const { data, error } = await supabase.from("staff_profiles").insert(payload as any).select("id").single();
        if (error) throw error;
        onAudit("Created staff profile", "staff_profile", data?.id, { name: `${form.surname} ${form.first_name}` });
      }
      onSuccess();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const Field = ({ label, name, type = "text", required = false }: { label: string; name: string; type?: string; required?: boolean }) => (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium">{label}{required && " *"}</Label>
      <Input type={type} value={(form as any)[name] || ""} onChange={e => set(name, e.target.value)} className="h-9 text-sm" />
    </div>
  );

  return (
    <div className="space-y-4">
      <Tabs defaultValue="personal" className="w-full">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="personal" className="text-xs gap-1"><User className="h-3 w-3 hidden sm:block" /> Personal</TabsTrigger>
          <TabsTrigger value="employment" className="text-xs gap-1"><Briefcase className="h-3 w-3 hidden sm:block" /> Employment</TabsTrigger>
          <TabsTrigger value="qualification" className="text-xs gap-1"><GraduationCap className="h-3 w-3 hidden sm:block" /> Qualification</TabsTrigger>
          <TabsTrigger value="nok" className="text-xs gap-1"><Heart className="h-3 w-3 hidden sm:block" /> Next of Kin</TabsTrigger>
        </TabsList>

        <TabsContent value="personal" className="space-y-3 mt-3">
          {!editProfile && (
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Link to Portal User</Label>
              <Select value={form.user_id} onValueChange={v => set("user_id", v)}>
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Optional - link to existing user" /></SelectTrigger>
                <SelectContent>
                  {staffList.map(s => (
                    <SelectItem key={s.user_id} value={s.user_id}>{s.full_name || s.email}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Surname" name="surname" required />
            <Field label="First Name" name="first_name" required />
            <Field label="Middle Name" name="middle_name" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Gender</Label>
              <Select value={form.gender} onValueChange={v => set("gender", v)}>
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Field label="Date of Birth" name="date_of_birth" type="date" />
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Marital Status</Label>
              <Select value={form.marital_status} onValueChange={v => set("marital_status", v)}>
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {["Single", "Married", "Divorced", "Widowed"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Phone" name="phone" />
            <Field label="Alternate Phone" name="alternate_phone" />
          </div>
          <Field label="Personal Email" name="personal_email" type="email" />
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Residential Address</Label>
            <Textarea value={form.residential_address} onChange={e => set("residential_address", e.target.value)} rows={2} className="text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">State of Origin</Label>
              <Select value={form.state_of_origin} onValueChange={v => set("state_of_origin", v)}>
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {NIGERIAN_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Field label="LGA" name="lga" />
            <Field label="Religion" name="religion" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Nationality" name="nationality" />
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Blood Group</Label>
              <Select value={form.blood_group} onValueChange={v => set("blood_group", v)}>
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Genotype</Label>
              <Select value={form.genotype} onValueChange={v => set("genotype", v)}>
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {["AA", "AS", "AC", "SS", "SC"].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="employment" className="space-y-3 mt-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Staff ID Number" name="staff_id_number" />
            <Field label="Department" name="department" />
            <Field label="Designation / Role" name="designation" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Employment Type</Label>
              <Select value={form.employment_type} onValueChange={v => set("employment_type", v)}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="full_time">Full Time</SelectItem>
                  <SelectItem value="part_time">Part Time</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="intern">Intern</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Field label="Date of Employment" name="date_of_employment" type="date" />
            <Field label="Date of Confirmation" name="date_of_confirmation" type="date" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Salary Grade / Level" name="salary_grade" />
            <Field label="Bank Name" name="bank_name" />
            <Field label="Account Number" name="bank_account_number" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Pension ID" name="pension_id" />
            <Field label="Tax ID (TIN)" name="tax_id" />
            <Field label="NHF ID" name="nhf_id" />
          </div>
        </TabsContent>

        <TabsContent value="qualification" className="space-y-3 mt-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Highest Qualification</Label>
              <Select value={form.highest_qualification} onValueChange={v => set("highest_qualification", v)}>
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {["SSCE", "OND", "HND", "NCE", "B.Sc", "B.Ed", "B.A", "PGDE", "M.Sc", "M.Ed", "M.A", "PhD"].map(q => (
                    <SelectItem key={q} value={q}>{q}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Field label="Year of Graduation" name="year_of_graduation" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Institution" name="institution" />
            <Field label="Course of Study" name="course_of_study" />
          </div>
          <Field label="Professional Body (e.g. TRCN, NIM)" name="professional_body" />
        </TabsContent>

        <TabsContent value="nok" className="space-y-3 mt-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Full Name" name="nok_name" />
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Relationship</Label>
              <Select value={form.nok_relationship} onValueChange={v => set("nok_relationship", v)}>
                <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {["Spouse", "Parent", "Sibling", "Child", "Friend", "Other"].map(r => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Phone Number" name="nok_phone" />
            <Field label="Email" name="nok_email" type="email" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Address</Label>
            <Textarea value={form.nok_address} onChange={e => set("nok_address", e.target.value)} rows={2} className="text-sm" />
          </div>
        </TabsContent>
      </Tabs>

      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving ? "Saving..." : editProfile ? "Update Profile" : "Create Staff Profile"}
      </Button>
    </div>
  );
}
