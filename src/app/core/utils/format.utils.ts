/**
 * Utilidades compartidas de formateo
 * Evita duplicación de lógica entre componentes y servicios
 */

/**
 * Formatea un número como moneda USD
 */
export function formatCurrency(value: number | undefined | null): string {
  if (value === undefined || value === null || isNaN(value)) {
    return '$0.00';
  }
  return new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD'
  }).format(value);
}

/**
 * Formatea una fecha para display
 */
export function formatDate(date: Date | string | undefined | null): string {
  if (!date) return 'N/A';
  try {
    return new Intl.DateTimeFormat('es-EC', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(date));
  } catch {
    return 'Fecha inválida';
  }
}

/**
 * Formatea una fecha para nombre de archivo (sin slashes)
 */
export function formatDateFile(date: Date | string): string {
  return formatDate(date).replace(/\//g, '-');
}
