import type { Fila } from './calculators/registry';

export function formatear(fila: Fila, locale: string, moneda: string): string {
  if (fila.formato === 'porcentaje') {
    return `${fila.valor.toLocaleString(locale, { maximumFractionDigits: 2 })} %`;
  }
  if (fila.formato === 'numero') {
    return fila.valor.toLocaleString(locale, { maximumFractionDigits: 2 });
  }
  // "|| 0" evita mostrar "-0".
  return new Intl.NumberFormat(locale, { style: 'currency', currency: fila.moneda ?? moneda }).format(fila.valor || 0);
}
