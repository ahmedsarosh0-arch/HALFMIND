import type { PayoneerBankDetails } from '../types';

/** Allows only safe http/https URLs (blocks javascript:, data:, etc.). */
export function sanitizeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/** Prevents spreadsheet formula injection when exporting user-supplied text to CSV. */
export function safeCsvCell(value: string | number): string {
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replaceAll('"', '""')}"`;
}

export function generateOrderId(): string {
  const year = new Date().getFullYear();
  const bytes = new Uint8Array(3);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const suffix = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `MOD-${year}-${suffix}`;
}

export function isPayoneerConfigured(details: PayoneerBankDetails): boolean {
  const hasBank =
    details.accountHolder.trim().length > 0 &&
    details.bankName.trim().length > 0 &&
    details.accountNumber.trim().length > 0 &&
    details.routingNumber.trim().length > 0;
  const hasEmail = details.payoneerEmail.trim().length > 0;
  const hasLink = sanitizeHttpUrl(details.paymentRequestUrl) !== null;
  return hasBank || hasEmail || hasLink;
}

export const DEFAULT_PAYONEER_LINK =
  'https://link.payoneer.com/Token?t=B3ADB14116574FC49B4B65EDE6FF9C7F&src=qr';

export const PAYONEER_QR_IMAGE_SRC =
  '/assets/aistudio/halfpriceai_604d9d26.png';

export const DEFAULT_PAYONEER_DETAILS: PayoneerBankDetails = {
  accountHolder: 'Ahmed Sarosh',
  payoneerEmail: '',
  bankName: '',
  routingNumber: '',
  accountNumber: '',
  swiftBic: '',
  accountType: 'Checking',
  currency: 'USD',
  bankAddress: '',
  paymentRequestUrl: DEFAULT_PAYONEER_LINK,
  instructions:
    'Scan the Payoneer QR code or open the payment link above to send the exact USD total, then paste your Payoneer transaction ID below so we can verify your order.',
};

export const EMPTY_PAYONEER_DETAILS = DEFAULT_PAYONEER_DETAILS;
