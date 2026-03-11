import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DisciplinaryRecord, HostelStudent, OffenceType } from "../types";

interface DisciplinaryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  students: HostelStudent[];
  onSave: (rec: Omit<DisciplinaryRecord, "id">) => void;
}

export const DisciplinaryDialog = ({ open, onOpenChange, students, onSave }: DisciplinaryDialogProps) => {
  const [form, setForm] = useState({
    studentId: "", studentName: "", studentClass: "", blockName: "",
    offenceType: "minor" as OffenceType, offence: "", description: "",
    actionTaken: "", reportedBy: "", incidentDate: new Date().toISOString().split('T')[0],
  });

  const handleSubmit = () => {
    if (!form.studentName || !form.offence) return;
    onSave({
      studentId: form.studentId || undefined,
      studentName: form.studentName,
      studentClass: form.studentClass,
      blockName: form.blockName,
      offenceType: form.offenceType,
      offence: form.offence,
      description: form.description,
      actionTaken: form.actionTaken,
      reportedBy: form.reportedBy,
      incidentDate: form.incidentDate,
      status: "open",
    });
    onOpenChange(false);
    setForm({ studentId: "", studentName: "", studentClass: "", blockName: "", offenceType: "minor", offence: "", description: "", actionTaken: "", reportedBy: "", incidentDate: new Date().toISOString().split('T')[0] });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Log Disciplinary Record</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Student</Label>
            <Select value={form.studentId} onValueChange={v => {
              const s = students.find(st => st.id === v);
              setForm(f => ({ ...f, studentId: v, studentName: s?.name || "", studentClass: s?.class || "", blockName: s?.blockName || "" }));
            }}>
              <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
              <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.name} - {s.class}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Severity</Label>
            <Select value={form.offenceType} onValueChange={v => setForm(f => ({ ...f, offenceType: v as OffenceType }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="minor">Minor</SelectItem>
                <SelectItem value="major">Major</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div><Label>Offence *</Label><Input value={form.offence} onChange={e => setForm(f => ({ ...f, offence: e.target.value }))} placeholder="e.g. Noise after lights out" /></div>
          <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
          <div><Label>Action Taken</Label><Input value={form.actionTaken} onChange={e => setForm(f => ({ ...f, actionTaken: e.target.value }))} placeholder="e.g. Warning, Suspension" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Reported By</Label><Input value={form.reportedBy} onChange={e => setForm(f => ({ ...f, reportedBy: e.target.value }))} /></div>
            <div><Label>Date</Label><Input type="date" value={form.incidentDate} onChange={e => setForm(f => ({ ...f, incidentDate: e.target.value }))} /></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!form.studentName || !form.offence}>Log Record</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
