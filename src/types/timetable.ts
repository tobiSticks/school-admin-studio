export interface TimetableEntry {
  id: string;
  subject: string;
  teacher: string;
  time: string;
  room: string;
}

export interface UpdateLog {
  id: string;
  timestamp: string;
  user?: string;
  action?: string;
  details?: string;
  changeType?: "edit" | "upload" | "auto-generate" | "revert";
  changedBy?: string;
  changeDetails?: string;
}
