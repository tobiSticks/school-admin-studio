import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, FileText, Upload, Trash2, Eye, Download, Filter, Calendar, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

const DOCUMENT_TYPES = [
  { value: "national_id", label: "National ID Card" },
  { value: "passport", label: "International Passport" },
  { value: "drivers_license", label: "Driver's License" },
  { value: "birth_certificate", label: "Birth Certificate" },
  { value: "degree_certificate", label: "Degree Certificate" },
  { value: "diploma", label: "Diploma" },
  { value: "nce_certificate", label: "NCE Certificate" },
  { value: "pgde", label: "PGDE Certificate" },
  { value: "masters_certificate", label: "Master's Certificate" },
  { value: "phd_certificate", label: "PhD Certificate" },
  { value: "teaching_license", label: "Teaching License/Permit" },
  { value: "trcn", label: "TRCN Certificate" },
  { value: "nysc_certificate", label: "NYSC Certificate" },
  { value: "professional_cert", label: "Professional Certification" },
  { value: "employment_letter", label: "Employment Letter" },
  { value: "appointment_letter", label: "Appointment Letter" },
  { value: "promotion_letter", label: "Promotion Letter" },
  { value: "medical_report", label: "Medical Report" },
  { value: "tax_id", label: "Tax Identification (TIN)" },
  { value: "pension_id", label: "Pension ID" },
  { value: "bank_details", label: "Bank Account Details" },
  { value: "guarantor_form", label: "Guarantor's Form" },
  { value: "reference_letter", label: "Reference Letter" },
  { value: "other", label: "Other Document" },
] as const;

interface StaffDocument {
  id: string;
  school_id: string;
  user_id: string;
  document_type: string;
  document_title: string;
  document_number: string | null;
  issuing_authority: string | null;
  issue_date: string | null;
  expiry_date: string | null;
  file_url: string | null;
  file_name: string | null;
  file_size: number | null;
  notes: string | null;
  status: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface StaffUser {
  user_id: string;
  full_name: string | null;
  email: string | null;
}

const StaffDocumentation = () => {
  const { toast } = useToast();
  const [documents, setDocuments] = useState<StaffDocument[]>([]);
  const [staffList, setStaffList] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStaff, setFilterStaff] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [viewDoc, setViewDoc] = useState<StaffDocument | null>(null);
  const [schoolId, setSchoolId] = useState<string | null>(null);

  const [form, setForm] = useState({
    user_id: "",
    document_type: "",
    document_title: "",
    document_number: "",
    issuing_authority: "",
    issue_date: "",
    expiry_date: "",
    notes: "",
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get school ID
      const { data: sid } = await supabase.rpc("get_user_school_id", { _user_id: user.id });
      if (sid) {
        setSchoolId(sid);
        await Promise.all([loadDocuments(sid), loadStaffList(sid)]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadDocuments = async (sid: string) => {
    const { data, error } = await supabase
      .from("staff_documents")
      .select("*")
      .eq("school_id", sid)
      .order("created_at", { ascending: false });
    if (!error && data) setDocuments(data as StaffDocument[]);
  };

  const loadStaffList = async (sid: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("user_id, full_name, email")
      .eq("school_id", sid);
    if (!error && data) setStaffList(data);
  };

  const handleSubmit = async () => {
    if (!form.user_id || !form.document_type || !form.document_title) {
      toast({ title: "Error", description: "Please fill all required fields.", variant: "destructive" });
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !schoolId) return;

    setUploading(true);
    let file_url: string | null = null;
    let file_name: string | null = null;
    let file_size: number | null = null;

    try {
      // Upload file if selected
      if (selectedFile) {
        const ext = selectedFile.name.split(".").pop();
        const path = `${schoolId}/${form.user_id}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("staff-documents")
          .upload(path, selectedFile);
        if (uploadErr) throw uploadErr;

        const { data: urlData } = supabase.storage
          .from("staff-documents")
          .getPublicUrl(path);
        file_url = urlData.publicUrl;
        file_name = selectedFile.name;
        file_size = selectedFile.size;
      }

      const { error } = await supabase.from("staff_documents").insert({
        school_id: schoolId,
        user_id: form.user_id,
        document_type: form.document_type,
        document_title: form.document_title,
        document_number: form.document_number || null,
        issuing_authority: form.issuing_authority || null,
        issue_date: form.issue_date || null,
        expiry_date: form.expiry_date || null,
        file_url,
        file_name,
        file_size,
        notes: form.notes || null,
        created_by: user.id,
      });

      if (error) throw error;

      toast({ title: "Success", description: "Document added successfully." });
      setIsDialogOpen(false);
      resetForm();
      await loadDocuments(schoolId);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (doc: StaffDocument) => {
    if (!confirm("Are you sure you want to delete this document?")) return;
    
    try {
      // Delete file from storage if exists
      if (doc.file_url) {
        const path = doc.file_url.split("/staff-documents/")[1];
        if (path) await supabase.storage.from("staff-documents").remove([path]);
      }

      const { error } = await supabase.from("staff_documents").delete().eq("id", doc.id);
      if (error) throw error;

      toast({ title: "Deleted", description: "Document removed successfully." });
      if (schoolId) await loadDocuments(schoolId);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const resetForm = () => {
    setForm({ user_id: "", document_type: "", document_title: "", document_number: "", issuing_authority: "", issue_date: "", expiry_date: "", notes: "" });
    setSelectedFile(null);
  };

  const getStaffName = (userId: string) => {
    const staff = staffList.find(s => s.user_id === userId);
    return staff?.full_name || staff?.email || "Unknown";
  };

  const getDocTypeLabel = (value: string) => {
    return DOCUMENT_TYPES.find(d => d.value === value)?.label || value;
  };

  const isExpired = (date: string | null) => {
    if (!date) return false;
    return new Date(date) < new Date();
  };

  const isExpiringSoon = (date: string | null) => {
    if (!date) return false;
    const d = new Date(date);
    const now = new Date();
    const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    return d > now && d <= thirtyDays;
  };

  const filtered = documents.filter(doc => {
    const matchSearch = searchQuery === "" ||
      doc.document_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.document_number?.toLowerCase().includes(searchQuery.toLowerCase())) ||
      getStaffName(doc.user_id).toLowerCase().includes(searchQuery.toLowerCase());
    const matchType = filterType === "all" || doc.document_type === filterType;
    const matchStaff = filterStaff === "all" || doc.user_id === filterStaff;
    return matchSearch && matchType && matchStaff;
  });

  const expiredCount = documents.filter(d => isExpired(d.expiry_date)).length;
  const expiringSoonCount = documents.filter(d => isExpiringSoon(d.expiry_date)).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Staff Documentation</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage and store credentials for individual staff members</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="gap-2 w-full sm:w-auto">
              <Plus className="h-4 w-4" /> Add Document
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[95vw] max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Staff Document</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Staff Member *</Label>
                  <Select value={form.user_id} onValueChange={v => setForm(f => ({ ...f, user_id: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select staff" /></SelectTrigger>
                    <SelectContent>
                      {staffList.map(s => (
                        <SelectItem key={s.user_id} value={s.user_id}>
                          {s.full_name || s.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Document Type *</Label>
                  <Select value={form.document_type} onValueChange={v => setForm(f => ({ ...f, document_type: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      {DOCUMENT_TYPES.map(d => (
                        <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Document Title *</Label>
                  <Input value={form.document_title} onChange={e => setForm(f => ({ ...f, document_title: e.target.value }))} placeholder="e.g. B.Sc. Computer Science" />
                </div>
                <div className="space-y-2">
                  <Label>Document Number</Label>
                  <Input value={form.document_number} onChange={e => setForm(f => ({ ...f, document_number: e.target.value }))} placeholder="e.g. ID-12345" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Issuing Authority</Label>
                  <Input value={form.issuing_authority} onChange={e => setForm(f => ({ ...f, issuing_authority: e.target.value }))} placeholder="e.g. University of Lagos" />
                </div>
                <div className="space-y-2">
                  <Label>Issue Date</Label>
                  <Input type="date" value={form.issue_date} onChange={e => setForm(f => ({ ...f, issue_date: e.target.value }))} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Expiry Date</Label>
                  <Input type="date" value={form.expiry_date} onChange={e => setForm(f => ({ ...f, expiry_date: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Upload File</Label>
                  <Input type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={e => setSelectedFile(e.target.files?.[0] || null)} />
                  <p className="text-xs text-muted-foreground">PDF, JPG, PNG, DOC (max 10MB)</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Additional notes..." rows={3} />
              </div>

              <Button onClick={handleSubmit} disabled={uploading} className="w-full">
                {uploading ? "Uploading..." : "Save Document"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold text-foreground">{documents.length}</p>
                <p className="text-xs text-muted-foreground">Total Documents</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Upload className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold text-foreground">{new Set(documents.map(d => d.user_id)).size}</p>
                <p className="text-xs text-muted-foreground">Staff with Docs</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-8 w-8 text-destructive" />
              <div>
                <p className="text-2xl font-bold text-foreground">{expiredCount}</p>
                <p className="text-xs text-muted-foreground">Expired</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-8 w-8 text-accent-foreground" />
              <div>
                <p className="text-2xl font-bold text-foreground">{expiringSoonCount}</p>
                <p className="text-xs text-muted-foreground">Expiring Soon</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search documents..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10" />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {DOCUMENT_TYPES.map(d => (
                  <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStaff} onValueChange={setFilterStaff}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="All Staff" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Staff</SelectItem>
                {staffList.map(s => (
                  <SelectItem key={s.user_id} value={s.user_id}>{s.full_name || s.email}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Documents Table */}
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow>
                <TableHead>Staff</TableHead>
                <TableHead>Document</TableHead>
                <TableHead className="hidden md:table-cell">Type</TableHead>
                <TableHead className="hidden lg:table-cell">Number</TableHead>
                <TableHead className="hidden lg:table-cell">Expiry</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No documents found.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map(doc => (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium">{getStaffName(doc.user_id)}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{doc.document_title}</p>
                        <p className="text-xs text-muted-foreground md:hidden">{getDocTypeLabel(doc.document_type)}</p>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant="outline" className="text-xs">{getDocTypeLabel(doc.document_type)}</Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm">{doc.document_number || "—"}</TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {doc.expiry_date ? (
                        <span className={`text-sm ${isExpired(doc.expiry_date) ? "text-destructive font-medium" : isExpiringSoon(doc.expiry_date) ? "text-orange-500 dark:text-orange-400 font-medium" : ""}`}>
                          {format(new Date(doc.expiry_date), "dd MMM yyyy")}
                        </span>
                      ) : "—"}
                    </TableCell>
                    <TableCell>
                      {isExpired(doc.expiry_date) ? (
                        <Badge variant="destructive" className="text-xs">Expired</Badge>
                      ) : isExpiringSoon(doc.expiry_date) ? (
                        <Badge variant="outline" className="border-orange-300 text-orange-600 dark:text-orange-400 text-xs">Expiring</Badge>
                      ) : (
                        <Badge variant="secondary" className="text-xs">Active</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setViewDoc(doc)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        {doc.file_url && (
                          <Button variant="ghost" size="icon" asChild>
                            <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                              <Download className="h-4 w-4" />
                            </a>
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(doc)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* View Document Dialog */}
      <Dialog open={!!viewDoc} onOpenChange={open => { if (!open) setViewDoc(null); }}>
        <DialogContent className="w-[95vw] max-w-lg">
          <DialogHeader>
            <DialogTitle>Document Details</DialogTitle>
          </DialogHeader>
          {viewDoc && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Staff Member</p>
                  <p className="font-medium">{getStaffName(viewDoc.user_id)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Document Type</p>
                  <p className="font-medium">{getDocTypeLabel(viewDoc.document_type)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Title</p>
                  <p className="font-medium">{viewDoc.document_title}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Number</p>
                  <p className="font-medium">{viewDoc.document_number || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Issuing Authority</p>
                  <p className="font-medium">{viewDoc.issuing_authority || "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Issue Date</p>
                  <p className="font-medium">{viewDoc.issue_date ? format(new Date(viewDoc.issue_date), "dd MMM yyyy") : "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Expiry Date</p>
                  <p className={`font-medium ${isExpired(viewDoc.expiry_date) ? "text-destructive" : ""}`}>
                    {viewDoc.expiry_date ? format(new Date(viewDoc.expiry_date), "dd MMM yyyy") : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  {isExpired(viewDoc.expiry_date) ? (
                    <Badge variant="destructive">Expired</Badge>
                  ) : (
                    <Badge variant="secondary">Active</Badge>
                  )}
                </div>
              </div>
              {viewDoc.notes && (
                <div>
                  <p className="text-muted-foreground text-sm">Notes</p>
                  <p className="text-sm mt-1">{viewDoc.notes}</p>
                </div>
              )}
              {viewDoc.file_url && (
                <Button variant="outline" className="w-full gap-2" asChild>
                  <a href={viewDoc.file_url} target="_blank" rel="noopener noreferrer">
                    <Download className="h-4 w-4" /> Download {viewDoc.file_name || "File"}
                  </a>
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StaffDocumentation;
