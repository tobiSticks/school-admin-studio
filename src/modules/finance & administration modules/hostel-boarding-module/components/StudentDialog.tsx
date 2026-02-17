import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { HostelStudent, HostelBlock, Room } from "../types";

interface StudentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student?: HostelStudent | null;
  blocks: HostelBlock[];
  rooms: Room[];
  onSave: (student: any) => void;
  mode?: "view" | "edit" | "assign" | "payment";
}

export const StudentDialog = ({ open, onOpenChange, student, blocks, rooms, onSave, mode = "assign" }: StudentDialogProps) => {
  const [form, setForm] = useState<any>({
    studentId: "", name: "", class: "", gender: "male",
    blockId: "", blockName: "", roomId: "", roomNumber: "",
    bedId: "", bedNumber: "", guardianName: "", guardianPhone: "",
    checkInDate: new Date().toISOString().split("T")[0],
    emergencyContact: "", medicalInfo: "", paymentStatus: "pending",
    feeAmount: 0, amountPaid: 0, balance: 0,
  });
  const [paymentAmount, setPaymentAmount] = useState(0);

  useEffect(() => {
    if (student) {
      setForm({ ...student });
      setPaymentAmount(0);
    } else {
      setForm({
        studentId: "", name: "", class: "", gender: "male",
        blockId: blocks[0]?.id || "", blockName: blocks[0]?.name || "",
        roomId: "", roomNumber: "", bedId: "", bedNumber: "",
        guardianName: "", guardianPhone: "",
        checkInDate: new Date().toISOString().split("T")[0],
        emergencyContact: "", medicalInfo: "", paymentStatus: "pending",
        feeAmount: 0, amountPaid: 0, balance: 0,
      });
    }
  }, [student, open, blocks]);

  const blockRooms = rooms.filter(r => r.blockId === form.blockId);

  const handleBlockChange = (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    setForm({ ...form, blockId, blockName: block?.name || "", roomId: "", roomNumber: "" });
  };

  const handleRoomChange = (roomId: string) => {
    const room = rooms.find(r => r.id === roomId);
    setForm({ ...form, roomId, roomNumber: room?.roomNumber || "", feeAmount: room?.feePerTerm || 0, balance: room?.feePerTerm || 0 });
  };

  const handlePayment = () => {
    if (!student) return;
    const newPaid = student.amountPaid + paymentAmount;
    const newBalance = Math.max(0, student.feeAmount - newPaid);
    const newStatus = newBalance === 0 ? "paid" : newPaid > 0 ? "partial" : "pending";
    onSave({ id: student.id, amountPaid: newPaid, balance: newBalance, paymentStatus: newStatus });
    onOpenChange(false);
  };

  const handleSave = () => {
    onSave(student ? { ...form, id: student.id } : form);
    onOpenChange(false);
  };

  if (mode === "view" && student) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{student.name}</DialogTitle>
            <DialogDescription>ID: {student.studentId}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-4 text-sm">
            <div className="p-3 border rounded-lg"><p className="text-muted-foreground">Class</p><p className="font-medium">{student.class}</p></div>
            <div className="p-3 border rounded-lg"><p className="text-muted-foreground">Gender</p><p className="font-medium capitalize">{student.gender}</p></div>
            <div className="p-3 border rounded-lg"><p className="text-muted-foreground">Block</p><p className="font-medium">{student.blockName}</p></div>
            <div className="p-3 border rounded-lg"><p className="text-muted-foreground">Room</p><p className="font-medium">{student.roomNumber}</p></div>
            <div className="p-3 border rounded-lg"><p className="text-muted-foreground">Bed</p><p className="font-medium">{student.bedNumber}</p></div>
            <div className="p-3 border rounded-lg"><p className="text-muted-foreground">Check-in</p><p className="font-medium">{student.checkInDate}</p></div>
            <div className="p-3 border rounded-lg"><p className="text-muted-foreground">Guardian</p><p className="font-medium">{student.guardianName}</p></div>
            <div className="p-3 border rounded-lg"><p className="text-muted-foreground">Phone</p><p className="font-medium">{student.guardianPhone}</p></div>
            <div className="p-3 border rounded-lg"><p className="text-muted-foreground">Fee</p><p className="font-medium">₦{student.feeAmount.toLocaleString()}</p></div>
            <div className="p-3 border rounded-lg"><p className="text-muted-foreground">Balance</p><p className="font-medium">₦{student.balance.toLocaleString()}</p></div>
            {student.medicalInfo && (
              <div className="col-span-2 p-3 border rounded-lg"><p className="text-muted-foreground">Medical Info</p><p className="font-medium">{student.medicalInfo}</p></div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (mode === "payment" && student) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>{student.name} - {student.studentId}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 border rounded-lg"><p className="text-muted-foreground">Fee</p><p className="font-medium">₦{student.feeAmount.toLocaleString()}</p></div>
              <div className="p-3 border rounded-lg"><p className="text-muted-foreground">Paid</p><p className="font-medium">₦{student.amountPaid.toLocaleString()}</p></div>
            </div>
            <div className="p-3 border rounded-lg bg-destructive/10">
              <p className="text-sm text-muted-foreground">Outstanding Balance</p>
              <p className="text-lg font-bold">₦{student.balance.toLocaleString()}</p>
            </div>
            <div className="space-y-2">
              <Label>Payment Amount (₦)</Label>
              <Input type="number" min={0} max={student.balance} value={paymentAmount} onChange={e => setPaymentAmount(parseFloat(e.target.value) || 0)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button onClick={handlePayment} disabled={paymentAmount <= 0 || paymentAmount > student.balance}>Record Payment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{student ? "Edit Student" : "Assign Student"}</DialogTitle>
          <DialogDescription>{student ? "Update student details" : "Assign a student to a hostel"}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Student ID</Label><Input value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} placeholder="STD/2024/001" /></div>
            <div className="space-y-2"><Label>Full Name</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Class</Label><Input value={form.class} onChange={e => setForm({ ...form, class: e.target.value })} placeholder="SSS 3A" /></div>
            <div className="space-y-2">
              <Label>Gender</Label>
              <Select value={form.gender} onValueChange={(v: "male" | "female") => setForm({ ...form, gender: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Block</Label>
              <Select value={form.blockId} onValueChange={handleBlockChange}>
                <SelectTrigger><SelectValue placeholder="Select block" /></SelectTrigger>
                <SelectContent>{blocks.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Room</Label>
              <Select value={form.roomId} onValueChange={handleRoomChange}>
                <SelectTrigger><SelectValue placeholder="Select room" /></SelectTrigger>
                <SelectContent>{blockRooms.map(r => <SelectItem key={r.id} value={r.id}>{r.roomNumber}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Bed Number</Label><Input value={form.bedNumber} onChange={e => setForm({ ...form, bedNumber: e.target.value })} /></div>
            <div className="space-y-2"><Label>Check-in Date</Label><Input type="date" value={form.checkInDate} onChange={e => setForm({ ...form, checkInDate: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Guardian Name</Label><Input value={form.guardianName} onChange={e => setForm({ ...form, guardianName: e.target.value })} /></div>
            <div className="space-y-2"><Label>Guardian Phone</Label><Input value={form.guardianPhone} onChange={e => setForm({ ...form, guardianPhone: e.target.value })} /></div>
          </div>
          <div className="space-y-2"><Label>Emergency Contact</Label><Input value={form.emergencyContact} onChange={e => setForm({ ...form, emergencyContact: e.target.value })} /></div>
          <div className="space-y-2"><Label>Medical Info</Label><Textarea value={form.medicalInfo || ""} onChange={e => setForm({ ...form, medicalInfo: e.target.value })} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={!form.name || !form.studentId}>{student ? "Update" : "Assign"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
