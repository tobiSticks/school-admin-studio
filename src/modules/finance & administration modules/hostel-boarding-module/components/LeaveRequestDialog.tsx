import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LeaveRequest, HostelStudent, LeaveType } from "../types";

interface LeaveRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  students: HostelStudent[];
  onSave: (req: Omit<LeaveRequest, "id">) => void;
}

const leaveTypes: { value: LeaveType; label: string }[] = [
  { value: "exeat", label: "Day Exeat" },
  { value: "weekend", label: "Weekend Leave" },
  { value: "holiday", label: "Holiday Leave" },
  { value: "medical", label: "Medical Leave" },
  { value: "emergency", label: "Emergency" },
];

export const LeaveRequestDialog = ({ open, onOpenChange, students, onSave }: LeaveRequestDialogProps) => {
  const [form, setForm] = useState({
    studentId: "", studentName: "", studentClass: "", blockName: "",
    leaveType: "exeat" as LeaveType, reason: "", destination: "",
    departureDate: "", returnDate: "", guardianPhone: "",
  });

  const handleSubmit = () => {
    if (!form.studentName || !form.reason || !form.destination) return;
    onSave({
      studentId: form.studentId || undefined,
      studentName: form.studentName,
      studentClass: form.studentClass,
      blockName: form.blockName,
      leaveType: form.leaveType,
      reason: form.reason,
      destination: form.destination,
      departureDate: form.departureDate || new Date().toISOString().split('T')[0],
      returnDate: form.returnDate || new Date().toISOString().split('T')[0],
      guardianPhone: form.guardianPhone,
      status: "pending",
    });
    onOpenChange(false);
    setForm({ studentId: "", studentName: "", studentClass: "", blockName: "", leaveType: "exeat", reason: "", destination: "", departureDate: "", returnDate: "", guardianPhone: "" });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>New Leave/Exeat Request</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Student</Label>
            <Select value={form.studentId} onValueChange={v => {
              const s = students.find(st => st.id === v);
              setForm(f => ({ ...f, studentId: v, studentName: s?.name || "", studentClass: s?.class || "", blockName: s?.blockName || "", guardianPhone: s?.guardianPhone || "" }));
            }}>
              <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
              <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.name} - {s.class}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Leave Type</Label>
            <Select value={form.leaveType} onValueChange={v => setForm(f => ({ ...f, leaveType: v as LeaveType }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{leaveTypes.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Reason *</Label><Textarea value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} /></div>
          <div><Label>Destination *</Label><Input value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Departure</Label><Input type="date" value={form.departureDate} onChange={e => setForm(f => ({ ...f, departureDate: e.target.value }))} /></div>
            <div><Label>Return</Label><Input type="date" value={form.returnDate} onChange={e => setForm(f => ({ ...f, returnDate: e.target.value }))} /></div>
          </div>
          <div><Label>Guardian Phone</Label><Input value={form.guardianPhone} onChange={e => setForm(f => ({ ...f, guardianPhone: e.target.value }))} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!form.studentName || !form.reason}>Submit Request</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
