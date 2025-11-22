import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function getGradeFromScore(score: number): string {
  if (score >= 70) return 'A';
  if (score >= 60) return 'B';
  if (score >= 50) return 'C';
  if (score >= 45) return 'D';
  if (score >= 40) return 'E';
  return 'F';
}

export function getAttendancePercentage(present: number, total: number): number {
  return total > 0 ? Math.round((present / total) * 100) : 0;
}

export function getSubmissionRate(submitted: number, total: number): number {
  return total > 0 ? Math.round((submitted / total) * 100) : 0;
}

export function getBehaviorColor(behavior: 'excellent' | 'good' | 'fair' | 'poor'): string {
  const colors = {
    excellent: 'text-green-600',
    good: 'text-blue-600',
    fair: 'text-yellow-600',
    poor: 'text-red-600'
  };
  return colors[behavior];
}

export function getStatusColor(status: 'pending' | 'graded' | 'overdue' | 'upcoming' | 'ongoing' | 'completed'): string {
  const colors = {
    pending: 'text-yellow-600',
    graded: 'text-green-600',
    overdue: 'text-red-600',
    upcoming: 'text-blue-600',
    ongoing: 'text-orange-600',
    completed: 'text-green-600'
  };
  return colors[status];
}
