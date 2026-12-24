/** Redondeo monetario a 2 decimales. */
export const redondear = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

export function exigirRango(valor: number, etiqueta: string, min = 0, max = 1e12): number {
  if (!Number.isFinite(valor) || valor < min || valor > max) {
    throw new RangeError(`${etiqueta}: se requiere un número entre ${min.toLocaleString('es')} y ${max.toLocaleString('es')}.`);
  }
  return valor;
}

/** Tramo de una escala progresiva: `hasta` es el límite superior acumulado. */
export interface Tramo { hasta: number; tasa: number }

export function impuestoProgresivo(base: number, tramos: readonly Tramo[]): number {
  let impuesto = 0;
  let desde = 0;
  for (const { hasta, tasa } of tramos) {
    if (base <= desde) break;
    impuesto += (Math.min(base, hasta) - desde) * tasa;
    desde = hasta;
  }
  return impuesto;
}
