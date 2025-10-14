export type AttendanceStatus = "Present" | "Absent" | "Late" | "Excused Absence";

export interface Student {
  id: string;
  name: string;
  class: string;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  studentId: string;
  studentName: string;
  class: string;
  status: AttendanceStatus;
  reason?: string;
  timeIn?: string;
  updatedBy: string;
  timestamp: string;
}

export const CLASSES = ["Nursery 1", "Nursery 2", "Nursery 3", "Grade 1", "Grade 2", "Grade 3"] as const;
