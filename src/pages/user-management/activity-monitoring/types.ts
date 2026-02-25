export interface ActivityLog {
  id: string;
  school_id: string;
  user_id: string;
  user_name: string;
  user_role: string | null;
  portal: string | null;
  action: string;
  action_category: string;
  entity_type: string | null;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  page_url: string | null;
  session_id: string | null;
  performed_at: string;
}

export interface ActivityFilters {
  search: string;
  portal: string;
  category: string;
  userRole: string;
  dateFrom: string;
  dateTo: string;
}

export const PORTALS = [
  "All Portals",
  "Admin Dashboard",
  "Parent",
  "Student",
  "Teacher",
  "Principal",
  "Vice Principal",
  "Bursar",
  "Accountant",
  "Librarian",
  "HR",
  "HOD",
  "Super Admin",
  "Tenant Admin",
];

export const CATEGORIES = [
  "All Categories",
  "navigation",
  "user_management",
  "communication",
  "academic",
  "finance",
  "settings",
  "notification",
  "analytics",
  "general",
];

export const CATEGORY_LABELS: Record<string, string> = {
  navigation: "Navigation",
  user_management: "User Management",
  communication: "Communication",
  academic: "Academic",
  finance: "Finance",
  settings: "Settings",
  notification: "Notification",
  analytics: "Analytics",
  general: "General",
};
