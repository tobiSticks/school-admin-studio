import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VisitorLog, HostelBlock, HostelStudent } from "../types";

interface VisitorLogDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  blocks: HostelBlock[];
  students: HostelStudent[];
  onSave: (visitor: Omit<VisitorLog, "id">) => void;
}

export const VisitorLogDialog = ({ open, onOpenChange, blocks, students, onSave }: VisitorLogDialogProps) => {
  const [form, setForm] = useState({
    studentName: "", visitorName: "", relationship: "", visitorPhone: "",
    visitorIdNumber: "", purpose: "", itemsBrought: "", authorizedBy: "",
    blockName: "", studentId: "",
  });

  const handleSubmit = () => {
    if (!form.visitorName || !form.studentName || !form.purpose) return;
    onSave({
      studentId: form.studentId || undefined,
      studentName: form.studentName,
      visitorName: form.visitorName,
      relationship: form.relationship,
      visitorPhone: form.visitorPhone,
      visitorIdNumber: form.visitorIdNumber,
      checkInTime: new Date().toISOString(),
      purpose: form.purpose,
      itemsBrought: form.itemsBrought,
      authorizedBy: form.authorizedBy,
      blockName: form.blockName,
      blockId: undefined,
    });
    onOpenChange(false);
    setForm({ studentName: "", visitorName: "", relationship: "", visitorPhone: "", visitorIdNumber: "", purpose: "", itemsBrought: "", authorizedBy: "", blockName: "", studentId: "" });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Log New Visitor</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Student Being Visited</Label>
            <Select value={form.studentId} onValueChange={v => {
              const s = students.find(st => st.id === v);
              setForm(f => ({ ...f, studentId: v, studentName: s?.name || "", blockName: s?.blockName || "" }));
            }}>
              <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
              <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.name} - {s.blockName}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Visitor Name *</Label><Input value={form.visitorName} onChange={e => setForm(f => ({ ...f, visitorName: e.target.value }))} /></div>
          <div><Label>Relationship</Label><Input value={form.relationship} onChange={e => setForm(f => ({ ...f, relationship: e.target.value }))} placeholder="e.g. Parent, Uncle, Sibling" /></div>
          <div><Label>Visitor Phone</Label><Input value={form.visitorPhone} onChange={e => setForm(f => ({ ...f, visitorPhone: e.target.value }))} /></div>
          <div><Label>Visitor ID Number</Label><Input value={form.visitorIdNumber} onChange={e => setForm(f => ({ ...f, visitorIdNumber: e.target.value }))} placeholder="NIN / Driver's Licence" /></div>
          <div><Label>Purpose *</Label><Input value={form.purpose} onChange={e => setForm(f => ({ ...f, purpose: e.target.value }))} /></div>
          <div><Label>Items Brought</Label><Textarea value={form.itemsBrought} onChange={e => setForm(f => ({ ...f, itemsBrought: e.target.value }))} placeholder="Food, provisions, etc." /></div>
          <div><Label>Authorized By</Label><Input value={form.authorizedBy} onChange={e => setForm(f => ({ ...f, authorizedBy: e.target.value }))} placeholder="Name of authorizing staff" /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!form.visitorName || !form.studentName}>Log Visitor</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
