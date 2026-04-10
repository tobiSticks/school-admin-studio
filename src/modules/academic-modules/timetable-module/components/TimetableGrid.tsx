import { SchoolLevel, UserRole, TimetableEntry, canEditTimetable, LEVEL_PERIODS, DAYS, PeriodSlot } from "../types/timetable";
import { Card } from "@/components/ui/card";
import { TimetableCell } from "./TimetableCell";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Loader2 } from "lucide-react";

interface TimetableGridProps {
  level: SchoolLevel;
  role: UserRole;
  entries: TimetableEntry[];
  loading: boolean;
  className: string;
  arm: string;
  onCellEdit: (entry: Partial<TimetableEntry> & { day_of_week: string; period_number: number }) => void;
  onCheckConflict: (teacher: string, day: string, period: number) => Promise<string | null>;
}

export const TimetableGrid = ({ level, role, entries, loading, className, arm, onCellEdit, onCheckConflict }: TimetableGridProps) => {
  const canEdit = canEditTimetable(role);
  const periods = LEVEL_PERIODS[level];

  const getEntry = (day: string, periodNumber: number) => {
    return entries.find(e => e.day_of_week === day && e.period_number === periodNumber);
  };

  if (loading) {
    return (
      <Card className="p-12 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </Card>
    );
  }

  return (
    <Card className="p-4 sm:p-6 shadow-lg border-border">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {className} — Arm {arm}
          </h2>
          <p className="text-sm text-muted-foreground">
            {level === "creche" ? "Crèche" : level === "jss" ? "Junior Secondary" : level === "sss" ? "Senior Secondary" : level.charAt(0).toUpperCase() + level.slice(1)} Level
          </p>
        </div>
        {!canEdit && (
          <Badge variant="outline" className="gap-1">
            <AlertCircle className="h-3 w-3" />
            View Only
          </Badge>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse min-w-[700px]">
          <thead>
            <tr className="bg-muted">
              <th className="border border-border p-2 text-left font-semibold text-xs w-[100px]">Time</th>
              {DAYS.map(day => (
                <th key={day} className="border border-border p-2 text-center font-semibold text-xs">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {periods.map((slot) => (
              <tr key={slot.period_number} className={slot.is_break ? "" : "hover:bg-muted/30 transition-colors"}>
                <td className={`border border-border p-2 text-xs font-medium ${slot.is_break ? "bg-muted" : "bg-muted/20"}`}>
                  <div>{slot.start_time} - {slot.end_time}</div>
                  {slot.is_break && (
                    <div className="text-[10px] text-muted-foreground">{slot.break_label}</div>
                  )}
                </td>
                {slot.is_break ? (
                  <td colSpan={5} className="border border-border p-3 text-center bg-muted/50">
                    <span className="text-sm font-medium text-muted-foreground">{slot.break_label}</span>
                  </td>
                ) : (
                  DAYS.map(day => {
                    const entry = getEntry(day, slot.period_number);
                    return (
                      <TimetableCell
                        key={`${day}-${slot.period_number}`}
                        entry={entry}
                        day={day}
                        periodNumber={slot.period_number}
                        startTime={slot.start_time}
                        endTime={slot.end_time}
                        level={level}
                        canEdit={canEdit}
                        onUpdate={onCellEdit}
                        onCheckConflict={onCheckConflict}
                      />
                    );
                  })
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
