export type UserRole = "admin" | "principal" | "vice_principal" | "headmaster" | "headmistress" | "teacher";

export type SchoolLevel = "creche" | "nursery" | "primary" | "jss" | "sss";

export interface TimetableEntry {
  id: string;
  school_id: string;
  class_name: string;
  arm: string;
  level: SchoolLevel;
  day_of_week: string;
  period_number: number;
  start_time: string;
  end_time: string;
  subject: string | null;
  teacher_name: string | null;
  classroom: string | null;
  term: string;
  academic_year: string;
  is_break: boolean;
  break_label: string | null;
  created_by: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface TimetableChangeLog {
  id: string;
  school_id: string;
  entry_id: string | null;
  changed_by: string | null;
  changed_by_name: string | null;
  change_type: string;
  previous_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  created_at: string;
}

export const SCHOOL_LEVELS: { value: SchoolLevel; label: string }[] = [
  { value: "creche", label: "Crèche" },
  { value: "nursery", label: "Nursery" },
  { value: "primary", label: "Primary" },
  { value: "jss", label: "Junior Secondary" },
  { value: "sss", label: "Senior Secondary" },
];

export const LEVEL_CLASSES: Record<SchoolLevel, string[]> = {
  creche: ["Creche 1", "Creche 2"],
  nursery: ["Nursery 1", "Nursery 2", "Nursery 3"],
  primary: ["Primary 1", "Primary 2", "Primary 3", "Primary 4", "Primary 5", "Primary 6"],
  jss: ["JSS 1", "JSS 2", "JSS 3"],
  sss: ["SS 1", "SS 2", "SS 3"],
};

export const ARMS = ["A", "B", "C", "D"];

export const TERMS = ["First Term", "Second Term", "Third Term"];

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export interface PeriodSlot {
  period_number: number;
  start_time: string;
  end_time: string;
  is_break: boolean;
  break_label?: string;
}

export const LEVEL_PERIODS: Record<SchoolLevel, PeriodSlot[]> = {
  creche: [
    { period_number: 1, start_time: "08:00", end_time: "08:45", is_break: false },
    { period_number: 2, start_time: "08:45", end_time: "09:30", is_break: false },
    { period_number: 3, start_time: "09:30", end_time: "10:00", is_break: true, break_label: "Snack Break" },
    { period_number: 4, start_time: "10:00", end_time: "10:45", is_break: false },
    { period_number: 5, start_time: "10:45", end_time: "11:30", is_break: false },
    { period_number: 6, start_time: "11:30", end_time: "12:15", is_break: false },
    { period_number: 7, start_time: "12:15", end_time: "13:00", is_break: true, break_label: "Closing" },
  ],
  nursery: [
    { period_number: 1, start_time: "08:00", end_time: "08:40", is_break: false },
    { period_number: 2, start_time: "08:40", end_time: "09:20", is_break: false },
    { period_number: 3, start_time: "09:20", end_time: "10:00", is_break: false },
    { period_number: 4, start_time: "10:00", end_time: "10:30", is_break: true, break_label: "Snack Break" },
    { period_number: 5, start_time: "10:30", end_time: "11:10", is_break: false },
    { period_number: 6, start_time: "11:10", end_time: "11:50", is_break: false },
    { period_number: 7, start_time: "11:50", end_time: "12:30", is_break: false },
    { period_number: 8, start_time: "12:30", end_time: "13:30", is_break: true, break_label: "Closing" },
  ],
  primary: [
    { period_number: 1, start_time: "08:00", end_time: "08:40", is_break: false },
    { period_number: 2, start_time: "08:40", end_time: "09:20", is_break: false },
    { period_number: 3, start_time: "09:20", end_time: "10:00", is_break: false },
    { period_number: 4, start_time: "10:00", end_time: "10:30", is_break: true, break_label: "Short Break" },
    { period_number: 5, start_time: "10:30", end_time: "11:10", is_break: false },
    { period_number: 6, start_time: "11:10", end_time: "11:50", is_break: false },
    { period_number: 7, start_time: "11:50", end_time: "12:30", is_break: false },
    { period_number: 8, start_time: "12:30", end_time: "13:00", is_break: true, break_label: "Lunch Break" },
    { period_number: 9, start_time: "13:00", end_time: "13:40", is_break: false },
    { period_number: 10, start_time: "13:40", end_time: "14:30", is_break: false },
  ],
  jss: [
    { period_number: 1, start_time: "08:00", end_time: "08:40", is_break: false },
    { period_number: 2, start_time: "08:40", end_time: "09:20", is_break: false },
    { period_number: 3, start_time: "09:20", end_time: "10:00", is_break: false },
    { period_number: 4, start_time: "10:00", end_time: "10:30", is_break: true, break_label: "Short Break" },
    { period_number: 5, start_time: "10:30", end_time: "11:10", is_break: false },
    { period_number: 6, start_time: "11:10", end_time: "11:50", is_break: false },
    { period_number: 7, start_time: "11:50", end_time: "12:30", is_break: false },
    { period_number: 8, start_time: "12:30", end_time: "13:00", is_break: true, break_label: "Lunch Break" },
    { period_number: 9, start_time: "13:00", end_time: "13:40", is_break: false },
    { period_number: 10, start_time: "13:40", end_time: "14:20", is_break: false },
    { period_number: 11, start_time: "14:20", end_time: "15:00", is_break: false },
  ],
  sss: [
    { period_number: 1, start_time: "08:00", end_time: "08:40", is_break: false },
    { period_number: 2, start_time: "08:40", end_time: "09:20", is_break: false },
    { period_number: 3, start_time: "09:20", end_time: "10:00", is_break: false },
    { period_number: 4, start_time: "10:00", end_time: "10:30", is_break: true, break_label: "Short Break" },
    { period_number: 5, start_time: "10:30", end_time: "11:10", is_break: false },
    { period_number: 6, start_time: "11:10", end_time: "11:50", is_break: false },
    { period_number: 7, start_time: "11:50", end_time: "12:30", is_break: false },
    { period_number: 8, start_time: "12:30", end_time: "13:00", is_break: true, break_label: "Lunch Break" },
    { period_number: 9, start_time: "13:00", end_time: "13:40", is_break: false },
    { period_number: 10, start_time: "13:40", end_time: "14:20", is_break: false },
    { period_number: 11, start_time: "14:20", end_time: "15:00", is_break: false },
  ],
};

export const LEVEL_SUBJECTS: Record<SchoolLevel, string[]> = {
  creche: ["Play Time", "Story Time", "Rhymes & Songs", "Art & Craft", "Nap Time", "Outdoor Play", "Show & Tell"],
  nursery: ["English", "Mathematics", "Science", "Social Studies", "Phonics", "Writing", "Art & Craft", "Rhymes & Songs", "Physical Education", "Moral Education"],
  primary: ["English Language", "Mathematics", "Basic Science", "Social Studies", "Civic Education", "Computer Studies", "Creative Arts", "Physical & Health Education", "Agricultural Science", "Christian Religious Studies", "Islamic Religious Studies", "French", "Yoruba", "Igbo", "Hausa", "Home Economics", "Music"],
  jss: ["English Language", "Mathematics", "Basic Science", "Basic Technology", "Social Studies", "Civic Education", "Computer Studies", "Business Studies", "Creative Arts", "Physical & Health Education", "Agricultural Science", "Christian Religious Studies", "Islamic Religious Studies", "French", "Yoruba", "Igbo", "Hausa", "Home Economics", "Music"],
  sss: ["English Language", "Mathematics", "Physics", "Chemistry", "Biology", "Further Mathematics", "Economics", "Government", "Literature in English", "Commerce", "Accounting", "Geography", "Computer Science", "Civic Education", "Agricultural Science", "Christian Religious Studies", "Islamic Religious Studies", "French", "Yoruba", "Igbo", "Hausa", "Technical Drawing", "Food & Nutrition", "Physical Education"],
};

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
