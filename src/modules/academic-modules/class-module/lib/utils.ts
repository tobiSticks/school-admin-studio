import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
  }).format(amount);
};

export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatTime = (time: string): string => {
  return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-NG', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

export const calculateOccupancyRate = (current: number, capacity: number): number => {
  return capacity > 0 ? Math.round((current / capacity) * 100) : 0;
};

export const getPerformanceGrade = (score: number): string => {
  if (score >= 75) return 'Excellent';
  if (score >= 65) return 'Very Good';
  if (score >= 55) return 'Good';
  if (score >= 45) return 'Average';
  if (score >= 40) return 'Pass';
  return 'Fail';
};

export const getAttendanceColor = (rate: number): string => {
  if (rate >= 95) return 'text-green-600';
  if (rate >= 85) return 'text-blue-600';
  if (rate >= 75) return 'text-yellow-600';
  return 'text-red-600';
};

export const getOccupancyColor = (rate: number): string => {
  if (rate >= 95) return 'text-red-600';
  if (rate >= 80) return 'text-yellow-600';
  return 'text-green-600';
};
