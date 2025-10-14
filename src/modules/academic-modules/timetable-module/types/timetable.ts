export type UserRole = "admin" | "principal" | "vice_principal" | "headmaster" | "headmistress" | "teacher";

export type SchoolLevel = "creche" | "nursery" | "primary" | "secondary";

export interface TimetableEntry {
  id: string;
  class: string;
  subject: string;
  teacher: string;
  time: string;
  classroom: string;
  level: SchoolLevel;
  dayOfWeek: string;
  lastUpdatedBy?: string;
  lastUpdatedTimestamp?: string;
}

export interface UpdateLog {
  id: string;
  changeType: "edit" | "upload" | "revert" | "auto-generate";
  changedBy: string;
  timestamp: string;
  changeDetails: string;
  previousData?: TimetableEntry;
  newData?: TimetableEntry;
}

export const SCHOOL_LEVELS: { value: SchoolLevel; label: string }[] = [
  { value: "creche", label: "Creche" },
  { value: "nursery", label: "Nursery" },
  { value: "primary", label: "Primary" },
  { value: "secondary", label: "Secondary" },
];

export const USER_ROLES: { value: UserRole; label: string }[] = [
  { value: "admin", label: "Admin" },
  { value: "principal", label: "Principal" },
  { value: "vice_principal", label: "Vice Principal" },
  { value: "headmaster", label: "Headmaster" },
  { value: "headmistress", label: "Headmistress" },
  { value: "teacher", label: "Teacher" },
];

export const canEditTimetable = (role: UserRole): boolean => {
  return ["admin", "principal", "vice_principal", "headmaster", "headmistress"].includes(role);
};

export const canRevertChanges = (role: UserRole): boolean => {
  return role === "admin";
};
