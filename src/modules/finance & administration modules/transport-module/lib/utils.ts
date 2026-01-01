import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function formatTime(timeString: string): string {
  return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-NG', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

export function calculateOccupancyRate(current: number, capacity: number): number {
  if (capacity === 0) return 0;
  return Math.round((current / capacity) * 100);
}

export function getVehicleStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: "text-green-600 bg-green-50",
    maintenance: "text-yellow-600 bg-yellow-50",
    inactive: "text-gray-600 bg-gray-50",
    "out-of-service": "text-red-600 bg-red-50"
  };
  return colors[status] || "text-gray-600 bg-gray-50";
}

export function getDriverStatusColor(status: string): string {
  const colors: Record<string, string> = {
    available: "text-green-600 bg-green-50",
    "on-trip": "text-blue-600 bg-blue-50",
    "off-duty": "text-gray-600 bg-gray-50",
    "on-leave": "text-orange-600 bg-orange-50"
  };
  return colors[status] || "text-gray-600 bg-gray-50";
}

export function getMaintenanceStatusColor(status: string): string {
  const colors: Record<string, string> = {
    scheduled: "text-blue-600 bg-blue-50",
    "in-progress": "text-yellow-600 bg-yellow-50",
    completed: "text-green-600 bg-green-50",
    overdue: "text-red-600 bg-red-50"
  };
  return colors[status] || "text-gray-600 bg-gray-50";
}

export function getTripStatusColor(status: string): string {
  const colors: Record<string, string> = {
    scheduled: "text-blue-600 bg-blue-50",
    "in-progress": "text-green-600 bg-green-50",
    completed: "text-gray-600 bg-gray-50",
    cancelled: "text-red-600 bg-red-50"
  };
  return colors[status] || "text-gray-600 bg-gray-50";
}

export function isMaintenanceDue(nextMaintenanceDate: string): boolean {
  const daysUntil = Math.floor((new Date(nextMaintenanceDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  return daysUntil <= 7;
}

export function isDocumentExpiring(expiryDate: string): boolean {
  const daysUntil = Math.floor((new Date(expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  return daysUntil <= 30 && daysUntil >= 0;
}

export function isDocumentExpired(expiryDate: string): boolean {
  return new Date(expiryDate) < new Date();
}

export function calculateFuelEfficiency(distance: number, fuelUsed: number): number {
  if (fuelUsed === 0) return 0;
  return Number((distance / fuelUsed).toFixed(2));
}

export function getVehicleConditionColor(condition: string): string {
  const colors: Record<string, string> = {
    excellent: "text-green-600",
    good: "text-blue-600",
    fair: "text-yellow-600",
    poor: "text-red-600"
  };
  return colors[condition] || "text-gray-600";
}

export function calculateRouteRevenue(studentsCount: number, feePerStudent: number): number {
  return studentsCount * feePerStudent;
}
