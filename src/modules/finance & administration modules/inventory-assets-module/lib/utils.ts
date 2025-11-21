import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateDepreciation(
  purchasePrice: number,
  depreciationRate: number,
  purchaseDate: string
): number {
  const yearsOwned = (new Date().getTime() - new Date(purchaseDate).getTime()) / (1000 * 60 * 60 * 24 * 365);
  const depreciation = purchasePrice * (depreciationRate / 100) * yearsOwned;
  return Math.max(0, purchasePrice - depreciation);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function generateAssetCode(category: string, sequence: number): string {
  const categoryPrefix: Record<string, string> = {
    'IT Equipment': 'IT',
    'Furniture': 'FUR',
    'Lab Equipment': 'LAB',
    'Sports Equipment': 'SPT',
    'Library Books': 'LIB',
    'Vehicles': 'VEH',
    'Buildings': 'BLD',
    'Land': 'LND',
    'Other': 'OTH',
  };
  
  const prefix = categoryPrefix[category] || 'AST';
  const year = new Date().getFullYear().toString().slice(-2);
  const seqStr = sequence.toString().padStart(4, '0');
  
  return `${prefix}-${year}-${seqStr}`;
}

export function isMaintenanceDue(lastMaintenanceDate?: string, intervalDays = 180): boolean {
  if (!lastMaintenanceDate) return true;
  
  const daysSinceLastMaintenance = 
    (new Date().getTime() - new Date(lastMaintenanceDate).getTime()) / (1000 * 60 * 60 * 24);
  
  return daysSinceLastMaintenance >= intervalDays;
}

export function getAssetAge(purchaseDate: string): string {
  const years = Math.floor((new Date().getTime() - new Date(purchaseDate).getTime()) / (1000 * 60 * 60 * 24 * 365));
  const months = Math.floor(((new Date().getTime() - new Date(purchaseDate).getTime()) / (1000 * 60 * 60 * 24 * 365) - years) * 12);
  
  if (years === 0) {
    return `${months} month${months !== 1 ? 's' : ''}`;
  }
  
  return `${years} year${years !== 1 ? 's' : ''}${months > 0 ? ` ${months} month${months !== 1 ? 's' : ''}` : ''}`;
}
