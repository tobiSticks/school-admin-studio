import { useState } from "react";
import { SchoolLevel, UserRole, TimetableEntry, canEditTimetable } from "../types/timetable";
import { Card } from "@/components/ui/card";
import { TimetableCell } from "./TimetableCell";
import { Badge } from "@/components/ui/badge";
import { AlertCircle } from "lucide-react";

interface TimetableGridProps {
  level: SchoolLevel;
  role: UserRole;
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TIME_SLOTS = [
  "08:00 - 09:00",
  "09:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "12:00 - 13:00",
  "14:00 - 15:00",
  "15:00 - 16:00",
];

const SAMPLE_DATA: Record<SchoolLevel, TimetableEntry[]> = {
  creche: [
    { id: "1", class: "Creche A", subject: "Play Time", teacher: "Mrs. Obi", time: "08:00 - 09:00", classroom: "Room 1", level: "creche", dayOfWeek: "Monday" },
    { id: "2", class: "Creche A", subject: "Story Time", teacher: "Mrs. Obi", time: "09:00 - 10:00", classroom: "Room 1", level: "creche", dayOfWeek: "Monday" },
  ],
  nursery: [
    { id: "3", class: "Nursery 1", subject: "English", teacher: "Miss Alade", time: "08:00 - 09:00", classroom: "Room 5", level: "nursery", dayOfWeek: "Monday" },
    { id: "4", class: "Nursery 1", subject: "Mathematics", teacher: "Mr. Bello", time: "09:00 - 10:00", classroom: "Room 5", level: "nursery", dayOfWeek: "Monday" },
  ],
  primary: [
    { id: "5", class: "Primary 3", subject: "Mathematics", teacher: "Mrs. Adebayo", time: "08:00 - 09:00", classroom: "Room 12", level: "primary", dayOfWeek: "Monday", lastUpdatedBy: "Admin", lastUpdatedTimestamp: "2025-10-14T15:45:00Z" },
    { id: "6", class: "Primary 3", subject: "English", teacher: "Mr. Chukwu", time: "09:00 - 10:00", classroom: "Room 12", level: "primary", dayOfWeek: "Monday" },
    { id: "7", class: "Primary 3", subject: "Science", teacher: "Dr. Okafor", time: "10:00 - 11:00", classroom: "Lab 1", level: "primary", dayOfWeek: "Monday" },
  ],
  secondary: [
    { id: "8", class: "JSS 2", subject: "Chemistry", teacher: "Dr. Ibrahim", time: "08:00 - 09:00", classroom: "Lab 3", level: "secondary", dayOfWeek: "Monday" },
    { id: "9", class: "JSS 2", subject: "Physics", teacher: "Mr. Eze", time: "09:00 - 10:00", classroom: "Lab 2", level: "secondary", dayOfWeek: "Monday" },
  ],
};

export const TimetableGrid = ({ level, role }: TimetableGridProps) => {
  const [timetableData, setTimetableData] = useState<TimetableEntry[]>(SAMPLE_DATA[level]);
  const canEdit = canEditTimetable(role);

  const getEntryForSlot = (day: string, time: string) => {
    return timetableData.find(entry => entry.dayOfWeek === day && entry.time === time);
  };

  const handleCellUpdate = (entry: TimetableEntry) => {
    setTimetableData(prev => {
      const index = prev.findIndex(e => e.id === entry.id);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = {
          ...entry,
          lastUpdatedBy: role === "admin" ? "Admin" : "Principal",
          lastUpdatedTimestamp: new Date().toISOString(),
        };
        return updated;
      }
      return [...prev, entry];
    });
  };

  return (
    <Card className="p-6 shadow-lg border-border">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">
          {level.charAt(0).toUpperCase() + level.slice(1)} Timetable
        </h2>
        {!canEdit && (
          <Badge variant="outline" className="gap-1">
            <AlertCircle className="h-3 w-3" />
            View Only
          </Badge>
        )}
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-muted">
              <th className="border border-border p-3 text-left font-semibold text-sm">Time</th>
              {DAYS.map(day => (
                <th key={day} className="border border-border p-3 text-center font-semibold text-sm">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TIME_SLOTS.map(time => (
              <tr key={time} className="hover:bg-muted/50 transition-colors">
                <td className="border border-border p-3 font-medium text-sm bg-muted/30">
                  {time}
                </td>
                {DAYS.map(day => {
                  const entry = getEntryForSlot(day, time);
                  return (
                    <TimetableCell
                      key={`${day}-${time}`}
                      entry={entry}
                      day={day}
                      time={time}
                      level={level}
                      canEdit={canEdit}
                      onUpdate={handleCellUpdate}
                    />
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
