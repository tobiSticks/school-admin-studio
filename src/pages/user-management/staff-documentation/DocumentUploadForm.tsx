import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DOCUMENT_TYPES, type StaffUser, type StaffDocument } from "./types";
import { Upload } from "lucide-react";

interface Props {
  schoolId: string;
  currentUserId: string;
  staffList: StaffUser[];
  editDoc?: StaffDocument | null;
  onSuccess: () => void;
  onAudit: (action: string, entityType: string, entityId?: string, details?: any) => void;
}

export function DocumentUploadForm({ schoolId, currentUserId, staffList, editDoc, onSuccess, onAudit }: Props) {
  const [form, setForm] = useState({
    user_id: editDoc?.user_id || "",
    document_type: editDoc?.document_type || "",
    document_title: editDoc?.document_title || "",
    document_number: editDoc?.document_number || "",
    issuing_authority: editDoc?.issuing_authority || "",
    issue_date: editDoc?.issue_date || "",
    expiry_date: editDoc?.expiry_date || "",
    notes: editDoc?.notes || "",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }));

  const uploadFile = async (file: File, userId: string): Promise<{ url: string; name: string; size: number }> => {
    const ext = file.name.split(".").pop();
    const path = `${schoolId}/${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from("staff-documents").upload(path, file);
    if (error) throw error;
    const { data } = supabase.storage.from("staff-documents").getPublicUrl(path);
    return { url: data.publicUrl, name: file.name, size: file.size };
  };

  const handleSubmit = async () => {
    if (!form.user_id || !form.document_type || !form.document_title) return;
    setUploading(true);

    try {
      if (editDoc) {
        // Update existing - create new version if file changed
        let fileData: any = {};
        if (files.length > 0) {
          const uploaded = await uploadFile(files[0], form.user_id);
          fileData = { file_url: uploaded.url, file_name: uploaded.name, file_size: uploaded.size };

          // Mark old as not latest, insert new version
          await supabase.from("staff_documents").update({ is_latest: false } as any).eq("id", editDoc.id);
          const { error } = await supabase.from("staff_documents").insert({
            school_id: schoolId,
            user_id: form.user_id,
            document_type: form.document_type,
            document_title: form.document_title,
            document_number: form.document_number || null,
            issuing_authority: form.issuing_authority || null,
            issue_date: form.issue_date || null,
            expiry_date: form.expiry_date || null,
            notes: form.notes || null,
            created_by: currentUserId,
            version: (editDoc.version || 1) + 1,
            parent_document_id: editDoc.parent_document_id || editDoc.id,
            is_latest: true,
            ...fileData,
          } as any);
          if (error) throw error;
          onAudit("Uploaded new document version", "document", editDoc.id, { title: form.document_title, version: (editDoc.version || 1) + 1 });
        } else {
          const { error } = await supabase.from("staff_documents").update({
            document_type: form.document_type,
            document_title: form.document_title,
            document_number: form.document_number || null,
            issuing_authority: form.issuing_authority || null,
            issue_date: form.issue_date || null,
            expiry_date: form.expiry_date || null,
            notes: form.notes || null,
          }).eq("id", editDoc.id);
          if (error) throw error;
          onAudit("Updated document details", "document", editDoc.id, { title: form.document_title });
        }
      } else {
        // Bulk upload: one record per file, or single record without file
        if (files.length > 1) {
          for (const file of files) {
            const uploaded = await uploadFile(file, form.user_id);
            await supabase.from("staff_documents").insert({
              school_id: schoolId,
              user_id: form.user_id,
              document_type: form.document_type,
              document_title: file.name.replace(/\.[^/.]+$/, ""),
              document_number: form.document_number || null,
              issuing_authority: form.issuing_authority || null,
              issue_date: form.issue_date || null,
              expiry_date: form.expiry_date || null,
              notes: form.notes || null,
              created_by: currentUserId,
              file_url: uploaded.url,
              file_name: uploaded.name,
              file_size: uploaded.size,
            });
          }
          onAudit("Bulk uploaded documents", "document", undefined, { count: files.length, staffId: form.user_id });
        } else {
          let fileData: any = {};
          if (files.length === 1) {
            const uploaded = await uploadFile(files[0], form.user_id);
            fileData = { file_url: uploaded.url, file_name: uploaded.name, file_size: uploaded.size };
          }
          const { data, error } = await supabase.from("staff_documents").insert({
            school_id: schoolId,
            user_id: form.user_id,
            document_type: form.document_type,
            document_title: form.document_title,
            document_number: form.document_number || null,
            issuing_authority: form.issuing_authority || null,
            issue_date: form.issue_date || null,
            expiry_date: form.expiry_date || null,
            notes: form.notes || null,
            created_by: currentUserId,
            ...fileData,
          }).select("id").single();
          if (error) throw error;
          onAudit("Added new document", "document", data?.id, { title: form.document_title });
        }
      }
      onSuccess();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Staff Member *</Label>
          <Select value={form.user_id} onValueChange={v => set("user_id", v)}>
            <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select staff" /></SelectTrigger>
            <SelectContent>
              {staffList.map(s => (
                <SelectItem key={s.user_id} value={s.user_id}>{s.full_name || s.email}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Document Type *</Label>
          <Select value={form.document_type} onValueChange={v => set("document_type", v)}>
            <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select type" /></SelectTrigger>
            <SelectContent>
              {DOCUMENT_TYPES.map(d => (
                <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Document Title *</Label>
          <Input value={form.document_title} onChange={e => set("document_title", e.target.value)} placeholder="e.g. B.Sc. Computer Science" className="h-9 text-sm" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Document Number</Label>
          <Input value={form.document_number} onChange={e => set("document_number", e.target.value)} placeholder="e.g. ID-12345" className="h-9 text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Issuing Authority</Label>
          <Input value={form.issuing_authority} onChange={e => set("issuing_authority", e.target.value)} placeholder="e.g. University of Lagos" className="h-9 text-sm" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Issue Date</Label>
          <Input type="date" value={form.issue_date} onChange={e => set("issue_date", e.target.value)} className="h-9 text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Expiry Date</Label>
          <Input type="date" value={form.expiry_date} onChange={e => set("expiry_date", e.target.value)} className="h-9 text-sm" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Upload File(s)</Label>
          <Input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            multiple={!editDoc}
            onChange={e => setFiles(Array.from(e.target.files || []))}
            className="h-9 text-sm"
          />
          <p className="text-xs text-muted-foreground">
            {editDoc ? "Upload new file to create a new version" : "PDF, JPG, PNG, DOC (max 10MB). Select multiple for bulk upload."}
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-medium">Notes</Label>
        <Textarea value={form.notes} onChange={e => set("notes", e.target.value)} placeholder="Additional notes..." rows={2} className="text-sm" />
      </div>

      <Button onClick={handleSubmit} disabled={uploading} className="w-full gap-2">
        <Upload className="h-4 w-4" />
        {uploading ? "Uploading..." : editDoc ? "Update Document" : files.length > 1 ? `Upload ${files.length} Documents` : "Save Document"}
      </Button>
    </div>
  );
}
