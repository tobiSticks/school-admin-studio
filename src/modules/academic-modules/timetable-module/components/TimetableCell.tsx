import { useState } from "react";
import { TimetableEntry, SchoolLevel, LEVEL_SUBJECTS } from "../types/timetable";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock, User, MapPin, AlertTriangle } from "lucide-react";

interface TimetableCellProps {
  entry?: TimetableEntry;
  day: string;
  periodNumber: number;
  startTime: string;
  endTime: string;
  level: SchoolLevel;
  canEdit: boolean;
  onUpdate: (entry: Partial<TimetableEntry> & { day_of_week: string; period_number: number }) => void;
  onCheckConflict: (teacher: string, day: string, period: number) => Promise<string | null>;
}

const SUBJECT_COLORS: Record<string, string> = {
  "Mathematics": "border-l-4 border-l-blue-500",
  "English Language": "border-l-4 border-l-green-500",
  "Physics": "border-l-4 border-l-purple-500",
  "Chemistry": "border-l-4 border-l-orange-500",
  "Biology": "border-l-4 border-l-emerald-500",
  "Basic Science": "border-l-4 border-l-teal-500",
};

export const TimetableCell = ({ entry, day, periodNumber, startTime, endTime, level, canEdit, onUpdate, onCheckConflict }: TimetableCellProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [subject, setSubject] = useState(entry?.subject || "");
  const [teacher, setTeacher] = useState(entry?.teacher_name || "");
  const [classroom, setClassroom] = useState(entry?.classroom || "");
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);

  const handleOpen = () => {
    if (!canEdit) return;
    setSubject(entry?.subject || "");
    setTeacher(entry?.teacher_name || "");
    setClassroom(entry?.classroom || "");
    setConflictWarning(null);
    setIsEditing(true);
  };

  const handleTeacherBlur = async () => {
    if (teacher) {
      const conflict = await onCheckConflict(teacher, day, periodNumber);
      setConflictWarning(conflict);
    }
  };

  const handleSave = () => {
    onUpdate({
      day_of_week: day,
      period_number: periodNumber,
      start_time: startTime,
      end_time: endTime,
      subject: subject || null,
      teacher_name: teacher || null,
      classroom: classroom || null,
      is_break: false,
    });
    setIsEditing(false);
  };

  const subjects = LEVEL_SUBJECTS[level];
  const colorClass = entry?.subject ? (SUBJECT_COLORS[entry.subject] || "") : "";

  return (
    <>
      <td
        className={`border border-border p-1.5 min-w-[120px] transition-all ${canEdit ? "cursor-pointer hover:bg-accent/10" : ""} ${entry?.subject ? `bg-card ${colorClass}` : "bg-muted/10"}`}
        onClick={handleOpen}
      >
        {entry?.subject ? (
          <div className="space-y-0.5">
            <div className="font-semibold text-xs text-primary leading-tight">{entry.subject}</div>
            <div className="text-[10px] text-muted-foreground flex items-center gap-0.5">
              <User className="h-2.5 w-2.5" />
              {entry.teacher_name}
            </div>
            {entry.classroom && (
              <div className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                <MapPin className="h-2.5 w-2.5" />
                {entry.classroom}
              </div>
            )}
          </div>
        ) : (
          <div className="text-[10px] text-muted-foreground text-center py-3">
            {canEdit ? "+" : "—"}
          </div>
        )}
      </td>

      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Edit Period</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {day}, {startTime} - {endTime}
            </div>

            <div className="grid gap-2">
              <Label>Subject</Label>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
                <SelectContent>
                  {subjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Teacher</Label>
              <Input value={teacher} onChange={e => setTeacher(e.target.value)} onBlur={handleTeacherBlur} placeholder="e.g., Mrs. Adebayo" />
              {conflictWarning && (
                <div className="flex items-center gap-1 text-xs text-destructive">
                  <AlertTriangle className="h-3 w-3" />
                  {conflictWarning}
                </div>
              )}
            </div>

            <div className="grid gap-2">
              <Label>Classroom</Label>
              <Input value={classroom} onChange={e => setClassroom(e.target.value)} placeholder="e.g., Room 12" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!subject}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
