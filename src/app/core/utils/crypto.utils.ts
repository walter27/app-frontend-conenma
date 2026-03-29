/**
 * Generates a UUID v4
 */
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Simple hash function for passwords (NOT cryptographically secure)
 * For production, use bcrypt or similar
 */
export function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
}

/**
 * Validates RUC format (13 digits for Ecuador)
 */
export function isValidRUC(ruc: string): boolean {
  if (!ruc) return false;
  if (ruc.length !== 13) return false;
  return /^\d{13}$/.test(ruc);
}

/**
 * Formats a date to ISO string for storage
 */
export function toISODateString(date: Date): string {
  return date.toISOString();
}

/**
 * Parses a date from ISO string
 */
export function parseDate(isoString: string): Date {
  return new Date(isoString);
}
