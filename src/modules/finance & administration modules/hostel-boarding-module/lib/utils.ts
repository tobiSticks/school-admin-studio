import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function calculateOccupancyRate(occupied: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((occupied / total) * 100);
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    available: "text-green-600 bg-green-50",
    occupied: "text-blue-600 bg-blue-50",
    maintenance: "text-orange-600 bg-orange-50",
    reserved: "text-yellow-600 bg-yellow-50",
    pending: "text-yellow-600 bg-yellow-50",
    "in-progress": "text-blue-600 bg-blue-50",
    completed: "text-green-600 bg-green-50",
    cancelled: "text-gray-600 bg-gray-50",
    paid: "text-green-600 bg-green-50",
    overdue: "text-red-600 bg-red-50",
    partial: "text-yellow-600 bg-yellow-50",
    low: "text-gray-600 bg-gray-50",
    medium: "text-yellow-600 bg-yellow-50",
    high: "text-orange-600 bg-orange-50",
    critical: "text-red-600 bg-red-50",
  };
  return colors[status] || "text-gray-600 bg-gray-50";
}

export function getPriorityColor(priority: string): string {
  const colors: Record<string, string> = {
    low: "text-gray-600",
    medium: "text-yellow-600",
    high: "text-orange-600",
    critical: "text-red-600",
  };
  return colors[priority] || "text-gray-600";
}

export function generateRoomCode(blockCode: string, floor: number, roomNumber: number): string {
  return `${blockCode}-${floor}${roomNumber.toString().padStart(2, '0')}`;
}

export function calculateBalance(total: number, paid: number): number {
  return Math.max(0, total - paid);
}

export function getPaymentStatus(balance: number, total: number): "paid" | "pending" | "partial" {
  if (balance === 0) return "paid";
  if (balance === total) return "pending";
  return "partial";
}
