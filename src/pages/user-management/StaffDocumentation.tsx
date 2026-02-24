import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus, Search, FileText, Upload, Trash2, Eye, Download, Filter,
  AlertTriangle, Calendar, Users, Shield, Pencil, History, FileDown
} from "lucide-react";
import { format } from "date-fns";
import { useStaffDocumentation } from "./staff-documentation/useStaffDocumentation";
import { StaffProfileForm } from "./staff-documentation/StaffProfileForm";
import { DocumentUploadForm } from "./staff-documentation/DocumentUploadForm";
import { AuditLogView } from "./staff-documentation/AuditLogView";
import { DOCUMENT_TYPES, type StaffDocument, type StaffProfile } from "./staff-documentation/types";
import { supabase } from "@/integrations/supabase/client";

const StaffDocumentation = () => {
  const {
    documents, profiles, staffList, auditLogs, loading,
    schoolId, currentUser, toast, refresh, logActivity,
  } = useStaffDocumentation();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStaff, setFilterStaff] = useState("all");
  const [profileSearch, setProfileSearch] = useState("");

  // Dialog states
  const [docDialogOpen, setDocDialogOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [viewDoc, setViewDoc] = useState<StaffDocument | null>(null);
  const [viewProfile, setViewProfile] = useState<StaffProfile | null>(null);
  const [editDoc, setEditDoc] = useState<StaffDocument | null>(null);
  const [editProfile, setEditProfile] = useState<StaffProfile | null>(null);
  const [versionHistory, setVersionHistory] = useState<StaffDocument[]>([]);
  const [showVersions, setShowVersions] = useState(false);

  const getStaffName = (userId: string) => {
    const staff = staffList.find(s => s.user_id === userId);
    return staff?.full_name || staff?.email || "Unknown";
  };

  const getDocTypeLabel = (value: string) =>
    DOCUMENT_TYPES.find(d => d.value === value)?.label || value;

  const isExpired = (date: string | null) => date ? new Date(date) < new Date() : false;
  const isExpiringSoon = (date: string | null) => {
    if (!date) return false;
    const d = new Date(date);
    const now = new Date();
    return d > now && d <= new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  };

  const latestDocs = documents.filter(d => d.is_latest !== false);

  const filteredDocs = latestDocs.filter(doc => {
    const matchSearch = searchQuery === "" ||
      doc.document_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.document_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getStaffName(doc.user_id).toLowerCase().includes(searchQuery.toLowerCase());
    const matchType = filterType === "all" || doc.document_type === filterType;
    const matchStaff = filterStaff === "all" || doc.user_id === filterStaff;
    return matchSearch && matchType && matchStaff;
  });

  const filteredProfiles = profiles.filter(p =>
    profileSearch === "" ||
    `${p.surname} ${p.first_name} ${p.middle_name || ""}`.toLowerCase().includes(profileSearch.toLowerCase()) ||
    p.department?.toLowerCase().includes(profileSearch.toLowerCase()) ||
    p.designation?.toLowerCase().includes(profileSearch.toLowerCase())
  );

  const expiredCount = latestDocs.filter(d => isExpired(d.expiry_date)).length;
  const expiringSoonCount = latestDocs.filter(d => isExpiringSoon(d.expiry_date)).length;

  const handleDelete = async (doc: StaffDocument) => {
    if (!confirm("Are you sure you want to delete this document?")) return;
    try {
      if (doc.file_url) {
        const path = doc.file_url.split("/staff-documents/")[1];
        if (path) await supabase.storage.from("staff-documents").remove([path]);
      }
      const { error } = await supabase.from("staff_documents").delete().eq("id", doc.id);
      if (error) throw error;
      toast({ title: "Deleted", description: "Document removed." });
      logActivity("Deleted document", "document", doc.id, { title: doc.document_title });
      refresh();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleDeleteProfile = async (profile: StaffProfile) => {
    if (!confirm(`Delete profile for ${profile.surname} ${profile.first_name}?`)) return;
    try {
      const { error } = await supabase.from("staff_profiles").delete().eq("id", profile.id);
      if (error) throw error;
      toast({ title: "Deleted", description: "Profile removed." });
      logActivity("Deleted staff profile", "staff_profile", profile.id, { name: `${profile.surname} ${profile.first_name}` });
      refresh();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const loadVersionHistory = (doc: StaffDocument) => {
    const parentId = doc.parent_document_id || doc.id;
    const versions = documents.filter(d => d.id === parentId || d.parent_document_id === parentId)
      .sort((a, b) => (b.version || 1) - (a.version || 1));
    setVersionHistory(versions);
    setShowVersions(true);
  };

  const exportDocuments = () => {
    const csv = [
      ["Staff", "Title", "Type", "Number", "Issuing Authority", "Issue Date", "Expiry Date", "Status"].join(","),
      ...filteredDocs.map(d => [
        getStaffName(d.user_id),
        `"${d.document_title}"`,
        getDocTypeLabel(d.document_type),
        d.document_number || "",
        d.issuing_authority || "",
        d.issue_date || "",
        d.expiry_date || "",
        isExpired(d.expiry_date) ? "Expired" : isExpiringSoon(d.expiry_date) ? "Expiring Soon" : "Active",
      ].join(","))
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `staff-documents-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    logActivity("Exported documents to CSV", "export", undefined, { count: filteredDocs.length });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-2">
            <Shield className="h-7 w-7 text-primary" />
            Staff Documentation
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Securely manage staff credentials, profiles & compliance records</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { icon: FileText, label: "Total Docs", value: latestDocs.length, color: "text-primary" },
          { icon: Users, label: "Staff Profiles", value: profiles.length, color: "text-primary" },
          { icon: Upload, label: "Staff with Docs", value: new Set(latestDocs.map(d => d.user_id)).size, color: "text-primary" },
          { icon: AlertTriangle, label: "Expired", value: expiredCount, color: "text-destructive" },
          { icon: Calendar, label: "Expiring Soon", value: expiringSoonCount, color: "text-orange-500" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center gap-2">
                <s.icon className={`h-6 w-6 ${s.color} shrink-0`} />
                <div className="min-w-0">
                  <p className="text-xl font-bold text-foreground">{s.value}</p>
                  <p className="text-xs text-muted-foreground truncate">{s.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="documents" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="documents" className="gap-1.5"><FileText className="h-4 w-4 hidden sm:block" /> Documents</TabsTrigger>
          <TabsTrigger value="profiles" className="gap-1.5"><Users className="h-4 w-4 hidden sm:block" /> Staff Profiles</TabsTrigger>
          <TabsTrigger value="audit" className="gap-1.5"><History className="h-4 w-4 hidden sm:block" /> Audit Log</TabsTrigger>
        </TabsList>

        {/* ---- Documents Tab ---- */}
        <TabsContent value="documents" className="space-y-4 mt-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-2 flex-1 w-full">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search documents..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10 h-9" />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-full sm:w-[180px] h-9">
                  <Filter className="h-3 w-3 mr-1" /><SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {DOCUMENT_TYPES.map(d => <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filterStaff} onValueChange={setFilterStaff}>
                <SelectTrigger className="w-full sm:w-[180px] h-9"><SelectValue placeholder="All Staff" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Staff</SelectItem>
                  {staffList.map(s => <SelectItem key={s.user_id} value={s.user_id}>{s.full_name || s.email}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button variant="outline" size="sm" onClick={exportDocuments} className="gap-1.5">
                <FileDown className="h-4 w-4" /> Export
              </Button>
              <Dialog open={docDialogOpen} onOpenChange={o => { setDocDialogOpen(o); if (!o) setEditDoc(null); }}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1.5"><Plus className="h-4 w-4" /> Add Document</Button>
                </DialogTrigger>
                <DialogContent className="w-[95vw] max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader><DialogTitle>{editDoc ? "Edit Document" : "Add Staff Document"}</DialogTitle></DialogHeader>
                  {schoolId && currentUser && (
                    <DocumentUploadForm
                      schoolId={schoolId}
                      currentUserId={currentUser.id}
                      staffList={staffList}
                      editDoc={editDoc}
                      onSuccess={() => { setDocDialogOpen(false); setEditDoc(null); refresh(); toast({ title: "Success", description: "Document saved." }); }}
                      onAudit={logActivity}
                    />
                  )}
                </DialogContent>
              </Dialog>
            </div>
          </div>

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
                  {filteredDocs.length === 0 ? (
                    <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No documents found.</TableCell></TableRow>
                  ) : filteredDocs.map(doc => (
                    <TableRow key={doc.id}>
                      <TableCell className="font-medium text-sm">{getStaffName(doc.user_id)}</TableCell>
                      <TableCell>
                        <p className="font-medium text-sm">{doc.document_title}</p>
                        <p className="text-xs text-muted-foreground md:hidden">{getDocTypeLabel(doc.document_type)}</p>
                        {doc.version > 1 && <Badge variant="outline" className="text-[10px] mt-0.5">v{doc.version}</Badge>}
                      </TableCell>
                      <TableCell className="hidden md:table-cell"><Badge variant="outline" className="text-xs">{getDocTypeLabel(doc.document_type)}</Badge></TableCell>
                      <TableCell className="hidden lg:table-cell text-sm">{doc.document_number || "—"}</TableCell>
                      <TableCell className="hidden lg:table-cell">
                        {doc.expiry_date ? (
                          <span className={`text-sm ${isExpired(doc.expiry_date) ? "text-destructive font-medium" : isExpiringSoon(doc.expiry_date) ? "text-orange-500 font-medium" : ""}`}>
                            {format(new Date(doc.expiry_date), "dd MMM yyyy")}
                          </span>
                        ) : "—"}
                      </TableCell>
                      <TableCell>
                        {isExpired(doc.expiry_date) ? <Badge variant="destructive" className="text-xs">Expired</Badge>
                          : isExpiringSoon(doc.expiry_date) ? <Badge variant="outline" className="border-orange-300 text-orange-600 text-xs">Expiring</Badge>
                          : <Badge variant="secondary" className="text-xs">Active</Badge>}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-0.5">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewDoc(doc)} title="View"><Eye className="h-3.5 w-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditDoc(doc); setDocDialogOpen(true); }} title="Edit"><Pencil className="h-3.5 w-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => loadVersionHistory(doc)} title="Version History"><History className="h-3.5 w-3.5" /></Button>
                          {doc.file_url && (
                            <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                              <a href={doc.file_url} target="_blank" rel="noopener noreferrer" title="Download"><Download className="h-3.5 w-3.5" /></a>
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(doc)} title="Delete"><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---- Staff Profiles Tab ---- */}
        <TabsContent value="profiles" className="space-y-4 mt-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search staff profiles..." value={profileSearch} onChange={e => setProfileSearch(e.target.value)} className="pl-10 h-9" />
            </div>
            <Dialog open={profileDialogOpen} onOpenChange={o => { setProfileDialogOpen(o); if (!o) setEditProfile(null); }}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1.5 w-full sm:w-auto"><Plus className="h-4 w-4" /> Add Staff Profile</Button>
              </DialogTrigger>
              <DialogContent className="w-[95vw] max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle>{editProfile ? "Edit Staff Profile" : "Create Staff Profile"}</DialogTitle></DialogHeader>
                {schoolId && currentUser && (
                  <StaffProfileForm
                    schoolId={schoolId}
                    currentUserId={currentUser.id}
                    staffList={staffList}
                    editProfile={editProfile}
                    onSuccess={() => { setProfileDialogOpen(false); setEditProfile(null); refresh(); toast({ title: "Success", description: "Profile saved." }); }}
                    onAudit={logActivity}
                  />
                )}
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredProfiles.length === 0 ? (
              <Card className="col-span-full"><CardContent className="py-8 text-center text-muted-foreground">No staff profiles found.</CardContent></Card>
            ) : filteredProfiles.map(p => (
              <Card key={p.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-foreground truncate">{p.surname} {p.first_name} {p.middle_name || ""}</h3>
                      <p className="text-xs text-muted-foreground">{p.designation || "No designation"} · {p.department || "No dept"}</p>
                      {p.staff_id_number && <Badge variant="outline" className="text-[10px] mt-1">{p.staff_id_number}</Badge>}
                    </div>
                    <div className="flex gap-0.5 shrink-0">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewProfile(p)} title="View"><Eye className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditProfile(p); setProfileDialogOpen(true); }} title="Edit"><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteProfile(p)} title="Delete"><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                    <div><span className="text-muted-foreground">Phone:</span> {p.phone || "—"}</div>
                    <div><span className="text-muted-foreground">Type:</span> {p.employment_type?.replace("_", " ") || "—"}</div>
                    <div><span className="text-muted-foreground">State:</span> {p.state_of_origin || "—"}</div>
                    <div><span className="text-muted-foreground">Qualification:</span> {p.highest_qualification || "—"}</div>
                  </div>
                  {p.nok_name && (
                    <div className="mt-2 pt-2 border-t border-border text-xs">
                      <span className="text-muted-foreground">Next of Kin:</span> {p.nok_name} ({p.nok_relationship || "—"})
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ---- Audit Log Tab ---- */}
        <TabsContent value="audit" className="mt-4">
          <AuditLogView logs={auditLogs} />
        </TabsContent>
      </Tabs>

      {/* View Document Dialog */}
      <Dialog open={!!viewDoc} onOpenChange={o => { if (!o) setViewDoc(null); }}>
        <DialogContent className="w-[95vw] max-w-lg">
          <DialogHeader><DialogTitle>Document Details</DialogTitle></DialogHeader>
          {viewDoc && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ["Staff Member", getStaffName(viewDoc.user_id)],
                  ["Document Type", getDocTypeLabel(viewDoc.document_type)],
                  ["Title", viewDoc.document_title],
                  ["Number", viewDoc.document_number || "—"],
                  ["Issuing Authority", viewDoc.issuing_authority || "—"],
                  ["Issue Date", viewDoc.issue_date ? format(new Date(viewDoc.issue_date), "dd MMM yyyy") : "—"],
                  ["Expiry Date", viewDoc.expiry_date ? format(new Date(viewDoc.expiry_date), "dd MMM yyyy") : "—"],
                  ["Version", `v${viewDoc.version || 1}`],
                  ["Added By", getStaffName(viewDoc.created_by)],
                  ["Date Added", format(new Date(viewDoc.created_at), "dd MMM yyyy HH:mm")],
                ].map(([label, val]) => (
                  <div key={label as string}>
                    <p className="text-muted-foreground text-xs">{label}</p>
                    <p className="font-medium">{val}</p>
                  </div>
                ))}
                <div>
                  <p className="text-muted-foreground text-xs">Status</p>
                  {isExpired(viewDoc.expiry_date) ? <Badge variant="destructive">Expired</Badge>
                    : isExpiringSoon(viewDoc.expiry_date) ? <Badge variant="outline" className="border-orange-300 text-orange-600">Expiring Soon</Badge>
                    : <Badge variant="secondary">Active</Badge>}
                </div>
              </div>
              {viewDoc.notes && <div><p className="text-muted-foreground text-xs">Notes</p><p className="text-sm mt-1">{viewDoc.notes}</p></div>}
              {viewDoc.file_url && (
                <>
                  {viewDoc.file_name?.match(/\.(jpg|jpeg|png|gif|webp)$/i) && (
                    <img src={viewDoc.file_url} alt="Preview" className="w-full max-h-60 object-contain rounded-md border" />
                  )}
                  {viewDoc.file_name?.match(/\.pdf$/i) && (
                    <iframe src={viewDoc.file_url} className="w-full h-60 rounded-md border" title="PDF Preview" />
                  )}
                  <Button variant="outline" className="w-full gap-2" asChild>
                    <a href={viewDoc.file_url} target="_blank" rel="noopener noreferrer"><Download className="h-4 w-4" /> Download {viewDoc.file_name || "File"}</a>
                  </Button>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* View Profile Dialog */}
      <Dialog open={!!viewProfile} onOpenChange={o => { if (!o) setViewProfile(null); }}>
        <DialogContent className="w-[95vw] max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Staff Profile Details</DialogTitle></DialogHeader>
          {viewProfile && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{viewProfile.surname} {viewProfile.first_name} {viewProfile.middle_name || ""}</h3>
              {[
                { title: "Personal Information", fields: [
                  ["Gender", viewProfile.gender], ["Date of Birth", viewProfile.date_of_birth ? format(new Date(viewProfile.date_of_birth), "dd MMM yyyy") : null],
                  ["Marital Status", viewProfile.marital_status], ["Phone", viewProfile.phone], ["Alt. Phone", viewProfile.alternate_phone],
                  ["Email", viewProfile.personal_email], ["Address", viewProfile.residential_address],
                  ["State", viewProfile.state_of_origin], ["LGA", viewProfile.lga], ["Nationality", viewProfile.nationality],
                  ["Religion", viewProfile.religion], ["Blood Group", viewProfile.blood_group], ["Genotype", viewProfile.genotype],
                ]},
                { title: "Employment", fields: [
                  ["Staff ID", viewProfile.staff_id_number], ["Department", viewProfile.department], ["Designation", viewProfile.designation],
                  ["Employment Type", viewProfile.employment_type?.replace("_", " ")],
                  ["Date of Employment", viewProfile.date_of_employment ? format(new Date(viewProfile.date_of_employment), "dd MMM yyyy") : null],
                  ["Confirmation Date", viewProfile.date_of_confirmation ? format(new Date(viewProfile.date_of_confirmation), "dd MMM yyyy") : null],
                  ["Salary Grade", viewProfile.salary_grade], ["Bank", viewProfile.bank_name], ["Account No.", viewProfile.bank_account_number],
                  ["Pension ID", viewProfile.pension_id], ["Tax ID", viewProfile.tax_id], ["NHF ID", viewProfile.nhf_id],
                ]},
                { title: "Qualifications", fields: [
                  ["Highest Qualification", viewProfile.highest_qualification], ["Year of Graduation", viewProfile.year_of_graduation],
                  ["Institution", viewProfile.institution], ["Course", viewProfile.course_of_study], ["Professional Body", viewProfile.professional_body],
                ]},
                { title: "Next of Kin", fields: [
                  ["Name", viewProfile.nok_name], ["Relationship", viewProfile.nok_relationship],
                  ["Phone", viewProfile.nok_phone], ["Email", viewProfile.nok_email], ["Address", viewProfile.nok_address],
                ]},
              ].map(section => (
                <div key={section.title}>
                  <h4 className="text-sm font-semibold text-primary mb-2 border-b pb-1">{section.title}</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-sm">
                    {section.fields.filter(([_, v]) => v).map(([label, val]) => (
                      <div key={label as string}>
                        <p className="text-muted-foreground text-xs">{label}</p>
                        <p className="font-medium">{val}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Version History Dialog */}
      <Dialog open={showVersions} onOpenChange={setShowVersions}>
        <DialogContent className="w-[95vw] max-w-lg">
          <DialogHeader><DialogTitle>Version History</DialogTitle></DialogHeader>
          <div className="space-y-2">
            {versionHistory.map(v => (
              <div key={v.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="text-sm font-medium">v{v.version || 1} — {v.document_title}</p>
                  <p className="text-xs text-muted-foreground">{format(new Date(v.created_at), "dd MMM yyyy HH:mm")} · {getStaffName(v.created_by)}</p>
                </div>
                <div className="flex gap-1">
                  {v.is_latest && <Badge variant="default" className="text-[10px]">Current</Badge>}
                  {v.file_url && (
                    <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                      <a href={v.file_url} target="_blank" rel="noopener noreferrer"><Download className="h-3.5 w-3.5" /></a>
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {versionHistory.length === 0 && <p className="text-center text-muted-foreground py-4">No version history.</p>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StaffDocumentation;
