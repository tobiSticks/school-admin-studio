import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatCurrency as globalFormatCurrency } from "@/lib/currency";
import { LucideIcon, Calendar, DollarSign, UserPlus, BookOpen, Clock } from "lucide-react";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return globalFormatCurrency(amount);
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function getPriorityColor(priority: 'high' | 'medium' | 'low'): string {
  const colors = {
    high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  };
  return colors[priority] || colors.medium;
}

export function getApprovalTypeColor(type: 'leave' | 'expense' | 'admission' | 'curriculum'): string {
  const colors = {
    leave: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    expense: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
    admission: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
    curriculum: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
  };
  return colors[type] || colors.leave;
}

export function getApprovalTypeIcon(type: 'leave' | 'expense' | 'admission' | 'curriculum'): LucideIcon {
  const icons = {
    leave: Calendar,
    expense: DollarSign,
    admission: UserPlus,
    curriculum: BookOpen,
  };
  return icons[type] || Clock;
}

export function getRatingColor(rating: number): string {
  if (rating >= 4.5) return 'text-yellow-500';
  if (rating >= 4.0) return 'text-green-500';
  if (rating >= 3.0) return 'text-blue-500';
  if (rating >= 2.0) return 'text-orange-500';
  return 'text-red-500';
}

export function getRatingLabel(rating: number): string {
  if (rating >= 4.5) return 'Outstanding';
  if (rating >= 4.0) return 'Excellent';
  if (rating >= 3.0) return 'Good';
  if (rating >= 2.0) return 'Satisfactory';
  return 'Needs Improvement';
}

export function getEventTypeColor(type: 'academic' | 'administrative' | 'social'): string {
  const colors = {
    academic: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    administrative: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    social: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
  };
  return colors[type] || colors.academic;
}

export function getEventStatusColor(status: 'upcoming' | 'ongoing' | 'completed'): string {
  const colors = {
    upcoming: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    ongoing: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    completed: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
  };
  return colors[status] || colors.upcoming;
}

export function getPerformanceTrend(value: number): { icon: 'up' | 'down' | 'stable'; color: string; label: string } {
  if (value > 2) {
    return {
      icon: 'up',
      color: 'text-green-600 dark:text-green-400',
      label: `+${value.toFixed(1)}% improvement`,
    };
  } else if (value < -2) {
    return {
      icon: 'down',
      color: 'text-red-600 dark:text-red-400',
      label: `${value.toFixed(1)}% decline`,
    };
  }
  return {
    icon: 'stable',
    color: 'text-muted-foreground',
    label: 'Stable',
  };
}
