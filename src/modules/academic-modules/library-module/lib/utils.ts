import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateFine(dueDate: string, returnDate: string = new Date().toISOString()): number {
  const due = new Date(dueDate);
  const returned = new Date(returnDate);
  const diffTime = returned.getTime() - due.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays <= 0) return 0;
  
  // ₦50 per day for overdue books
  return diffDays * 50;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    available: "text-green-600 bg-green-50",
    borrowed: "text-blue-600 bg-blue-50",
    reserved: "text-yellow-600 bg-yellow-50",
    maintenance: "text-orange-600 bg-orange-50",
    lost: "text-red-600 bg-red-50",
    overdue: "text-destructive bg-destructive/10",
    active: "text-green-600 bg-green-50",
    returned: "text-gray-600 bg-gray-50",
  };
  return colors[status] || "text-gray-600 bg-gray-50";
}

export function generateCallNumber(category: string): string {
  const deweyMap: Record<string, string> = {
    "General Works": "000",
    "Philosophy": "100",
    "Religion": "200",
    "Social Sciences": "300",
    "Language": "400",
    "Science": "500",
    "Technology": "600",
    "Arts": "700",
    "Literature": "800",
    "History": "900",
    "Fiction": "FIC",
    "Biography": "BIO",
    "Reference": "REF",
  };
  
  const base = deweyMap[category] || "000";
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${base}.${random}`;
}

export function formatCurrency(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function getDueDays(type: "student" | "teacher" | "staff"): number {
  const dueDays = {
    student: 14,
    teacher: 30,
    staff: 21,
  };
  return dueDays[type];
}
