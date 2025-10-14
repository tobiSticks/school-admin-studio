import { useState } from "react";
import { TimetableEntry, SchoolLevel } from "../types/timetable";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Clock, User, BookOpen, MapPin } from "lucide-react";

interface TimetableCellProps {
  entry?: TimetableEntry;
  day: string;
  time: string;
  level: SchoolLevel;
  canEdit: boolean;
  onUpdate: (entry: TimetableEntry) => void;
}

export const TimetableCell = ({ entry, day, time, level, canEdit, onUpdate }: TimetableCellProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<TimetableEntry>>(
    entry || { dayOfWeek: day, time, level }
  );

  const handleSave = () => {
    if (formData.class && formData.subject && formData.teacher && formData.classroom) {
      onUpdate({
        id: entry?.id || crypto.randomUUID(),
        class: formData.class,
        subject: formData.subject,
        teacher: formData.teacher,
        classroom: formData.classroom,
        time,
        dayOfWeek: day,
        level,
      });
      setIsEditing(false);
    }
  };

  return (
    <>
      <td
        className={`border border-border p-2 min-w-[150px] transition-all ${
          canEdit ? "cursor-pointer hover:bg-accent/10" : ""
        } ${entry ? "bg-card" : "bg-muted/20"}`}
        onClick={() => canEdit && setIsEditing(true)}
      >
        {entry ? (
          <div className="space-y-1">
            <div className="font-semibold text-sm text-primary">{entry.subject}</div>
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <User className="h-3 w-3" />
              {entry.teacher}
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {entry.classroom}
            </div>
            {entry.lastUpdatedTimestamp && (
              <div className="text-xs text-info pt-1 border-t border-border/50">
                Updated by {entry.lastUpdatedBy}
              </div>
            )}
          </div>
        ) : (
          <div className="text-xs text-muted-foreground text-center py-4">
            {canEdit ? "Click to add" : "—"}
          </div>
        )}
      </td>

      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Timetable Entry</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {day}, {time}
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="class">Class</Label>
              <Input
                id="class"
                value={formData.class || ""}
                onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                placeholder="e.g., Primary 3"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={formData.subject || ""}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="e.g., Mathematics"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="teacher">Teacher</Label>
              <Input
                id="teacher"
                value={formData.teacher || ""}
                onChange={(e) => setFormData({ ...formData, teacher: e.target.value })}
                placeholder="e.g., Mrs. Adebayo"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="classroom">Classroom</Label>
              <Input
                id="classroom"
                value={formData.classroom || ""}
                onChange={(e) => setFormData({ ...formData, classroom: e.target.value })}
                placeholder="e.g., Room 12"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
