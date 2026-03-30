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
