import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AttendanceRecord } from "../type/attendance";
import { StatusBadge } from "./StatusBadge.tsx";
import { format } from "date-fns";

interface AttendancePreviewProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  records: AttendanceRecord[];
}

export function AttendancePreview({ open, onClose, onConfirm, records }: AttendancePreviewProps) {
  const presentCount = records.filter((r) => r.status === "Present").length;
  const absentCount = records.filter((r) => r.status === "Absent").length;
  const lateCount = records.filter((r) => r.status === "Late").length;
  const excusedCount = records.filter((r) => r.status === "Excused Absence").length;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Preview Attendance Records</DialogTitle>
          <DialogDescription>
            Review the attendance records before submitting. Total: {records.length} student(s)
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-4 gap-4 my-4">
          <div className="bg-success/10 p-3 rounded-lg text-center">
            <p className="text-2xl font-bold text-success">{presentCount}</p>
            <p className="text-sm text-muted-foreground">Present</p>
          </div>
          <div className="bg-destructive/10 p-3 rounded-lg text-center">
            <p className="text-2xl font-bold text-destructive">{absentCount}</p>
            <p className="text-sm text-muted-foreground">Absent</p>
          </div>
          <div className="bg-warning/10 p-3 rounded-lg text-center">
            <p className="text-2xl font-bold text-warning">{lateCount}</p>
            <p className="text-sm text-muted-foreground">Late</p>
          </div>
          <div className="bg-secondary/50 p-3 rounded-lg text-center">
            <p className="text-2xl font-bold">{excusedCount}</p>
            <p className="text-sm text-muted-foreground">Excused</p>
          </div>
        </div>

        <div className="space-y-3">
          {records.map((record) => (
            <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/30">
              <div className="flex-1">
                <p className="font-semibold">{record.studentName}</p>
                <p className="text-sm text-muted-foreground">
                  ID: {record.studentId} • {record.class}
                </p>
                {record.reason && <p className="text-sm text-muted-foreground mt-1">Reason: {record.reason}</p>}
                {record.timeIn && <p className="text-sm text-muted-foreground mt-1">Time In: {record.timeIn}</p>}
              </div>
              <StatusBadge status={record.status} />
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>Confirm & Submit</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
