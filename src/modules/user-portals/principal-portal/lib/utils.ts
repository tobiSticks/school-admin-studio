import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatCurrency as globalFormatCurrency } from "@/lib/currency";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return globalFormatCurrency(amount);
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}
