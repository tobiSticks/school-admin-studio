import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-NG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export function formatTime(timeString: string): string {
  const [hours, minutes] = timeString.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const formattedHour = hour % 12 || 12;
  return `${formattedHour}:${minutes} ${ampm}`;
}

export function getGradeFromScore(score: number): string {
  if (score >= 80) return 'A1';
  if (score >= 70) return 'B2';
  if (score >= 60) return 'B3';
  if (score >= 50) return 'C4';
  if (score >= 45) return 'C5';
  if (score >= 40) return 'C6';
  if (score >= 35) return 'D7';
  if (score >= 30) return 'E8';
  return 'F9';
}

export function getGradeColor(grade: string): string {
  if (grade.startsWith('A')) return 'text-green-600';
  if (grade.startsWith('B')) return 'text-blue-600';
  if (grade.startsWith('C')) return 'text-yellow-600';
  if (grade.startsWith('D') || grade.startsWith('E')) return 'text-orange-600';
  return 'text-red-600';
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'Present':
    case 'Paid':
    case 'Submitted':
    case 'Graded':
      return 'text-green-600 bg-green-50';
    case 'Absent':
    case 'Overdue':
      return 'text-red-600 bg-red-50';
    case 'Late':
    case 'Partial':
      return 'text-orange-600 bg-orange-50';
    case 'Pending':
      return 'text-yellow-600 bg-yellow-50';
    case 'Excused':
      return 'text-blue-600 bg-blue-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
}

export function calculateDaysUntil(dateString: string): number {
  const date = new Date(dateString);
  const today = new Date();
  const diffTime = date.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export function isUpcoming(dateString: string, daysThreshold: number = 7): boolean {
  const daysUntil = calculateDaysUntil(dateString);
  return daysUntil >= 0 && daysUntil <= daysThreshold;
}

export function isPastDue(dateString: string): boolean {
  return calculateDaysUntil(dateString) < 0;
}
