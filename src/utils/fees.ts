import { OrderType } from '../types';

/**
 * Calculate trading fee based on order type and amount
 * @param amount - The trade amount
 * @param feePercentage - Fee percentage (e.g., 0.1 for 0.1%)
 * @returns The calculated fee
 */
export function calculateFee(amount: number, feePercentage: number): number {
  return (amount * feePercentage) / 100;
}

/**
 * Calculate the total cost including fees for a buy order
 * @param price - Price per unit
 * @param amount - Amount to buy
 * @param feePercentage - Fee percentage
 * @returns Total cost including fees
 */
export function calculateBuyTotal(
  price: number,
  amount: number,
  feePercentage: number
): { subtotal: number; fee: number; total: number } {
  const subtotal = price * amount;
  const fee = calculateFee(subtotal, feePercentage);
  const total = subtotal + fee;

  return { subtotal, fee, total };
}

/**
 * Calculate the total received after fees for a sell order
 * @param price - Price per unit
 * @param amount - Amount to sell
 * @param feePercentage - Fee percentage
 * @returns Total received after fees
 */
export function calculateSellTotal(
  price: number,
  amount: number,
  feePercentage: number
): { subtotal: number; fee: number; total: number } {
  const subtotal = price * amount;
  const fee = calculateFee(subtotal, feePercentage);
  const total = subtotal - fee;

  return { subtotal, fee, total };
}

/**
 * Format currency for display
 * @param amount - Amount to format
 * @param currency - Currency symbol
 * @param decimals - Number of decimal places
 * @returns Formatted string
 */
export function formatCurrency(
  amount: number,
  currency: string,
  decimals: number = 2
): string {
  return `${amount.toFixed(decimals)} ${currency}`;
}
