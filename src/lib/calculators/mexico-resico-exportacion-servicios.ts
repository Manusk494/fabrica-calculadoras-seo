/**
 * RESICO personas físicas con exportación de servicios - México.
 * VIGENCIA: reformas publicadas hasta el 13/11/2026, verificado el 31/12/2026.
 * Fuentes oficiales:
 * - LISR art. 113-E (tasas y tope): https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf
 * - LIVA art. 29 (exportación a tasa 0 %): https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf
 * - SAT: https://www.sat.gob.mx/
 */
import { exigirRango, redondear } from './util';

/** La tasa del tramo se aplica sobre todo el ingreso cobrado (no es progresiva). */
export const TABLA_RESICO = [
  { hasta: 25_000, tasa: 1 },
  { hasta: 50_000, tasa: 1.1 },
  { hasta: 83_333.33, tasa: 1.5 },
  { hasta: 208_333.33, tasa: 2 },
  { hasta: Infinity, tasa: 2.5 },
] as const;
export const TOPE_RESICO_2026 = 3_500_000;
export const TOPE_RESICO_2027 = 5_000_000;

export interface EntradaResico {
  /** Ingreso cobrado en el mes, sin IVA (USD). */
  montoUsd: number;
  tipoCambio: number;
  comisionPorcentaje: number;
  comisionFijaUsd: number;
  /** Gastos fijos mensuales (MXN). */
  gastos: number;
  /** Seguridad social voluntaria u otros aportes mensuales (MXN). */
  seguridadSocial: number;
}

export function calcularResico(e: EntradaResico) {
  const montoUsd = exigirRango(e.montoUsd, 'Ingreso cobrado', 0, 1e9);
  const tipoCambio = exigirRango(e.tipoCambio, 'Tipo de cambio', 0.0001, 1e6);
  const porcentaje = exigirRango(e.comisionPorcentaje, 'Comisión (%)', 0, 100);
  const fija = exigirRango(e.comisionFijaUsd, 'Comisión fija');
  const gastos = exigirRango(e.gastos, 'Gastos');
  const seguridadSocial = exigirRango(e.seguridadSocial, 'Seguridad social');

  const ingreso = redondear(montoUsd * tipoCambio);
  const tasa = TABLA_RESICO.find((t) => ingreso <= t.hasta)!.tasa;
  const isr = redondear((ingreso * tasa) / 100);
  const comisiones = redondear(Math.min(montoUsd, (montoUsd * porcentaje) / 100 + fija) * tipoCambio);
  const neto = redondear(ingreso - isr - comisiones - gastos - seguridadSocial);
  const ingresoAnual = redondear(ingreso * 12);

  return {
    ingreso, tasa, isr, comisiones, gastos, seguridadSocial, neto, ingresoAnual,
    netoUsd: redondear(neto / tipoCambio),
    excedeTope2026: ingresoAnual > TOPE_RESICO_2026,
    excedeTope2027: ingresoAnual > TOPE_RESICO_2027,
  };
}
