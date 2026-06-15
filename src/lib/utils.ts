import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Fixed conversion rate: 1 USD = 135 NPR
export const USD_TO_NPR = 135;

export function toNPR(usdPrice: number): number {
  return Math.round(usdPrice * USD_TO_NPR);
}

export function formatNPR(nprAmount: number): string {
  return `NPR ${nprAmount.toLocaleString('en-NP')}`;
}

// Khalti expects amount in paisa (1 NPR = 100 paisa)
export function toKhaltiPaisa(nprAmount: number): number {
  return nprAmount * 100;
}
