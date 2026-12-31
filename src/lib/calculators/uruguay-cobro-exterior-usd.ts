/**
 * Cobro de servicios al exterior en USD - Uruguay (trabajador independiente).
 * VIGENCIA: ejercicio 2026, verificado el 31/12/2026. La BPC 2027 aún no estaba publicada.
 * Fuentes oficiales:
 * - BPC 2026 = $ 6.864 (Decreto 11/026):
 *   https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/base-prestaciones-contribuciones-bpc
 * - DGI, IRPF para trabajadores independientes (30 % de gastos; deducciones al 14 % u 8 %):
 *   https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/irpf-para-trabajadores-independientes
 * - BPS, Comunicado R 5/2026 (escala): https://www.bps.gub.uy/bps/file/23860/3/2026---comunicado-r-5---valores-escalas-irpf-2026.pdf
 * - BCU, cotización de referencia del 30/12/2026: $ 41,34 por dólar: https://www.bcu.gub.uy/
 */
import { BPC_2026 } from './uruguay-salario-liquido-irpf';
import { exigirRango, impuestoProgresivo, redondear, type Tramo } from './util';

export const TC_BCU_UYU = 41.34;
export const REGIMENES_UY = { irpf: 1, irae: 2 } as const;

const escala: Tramo[] = (
  [[7, 0], [10, 0.10], [15, 0.15], [30, 0.24], [50, 0.25], [75, 0.27], [115, 0.31], [Infinity, 0.36]] as const
).map(([bpc, tasa]) => ({ hasta: bpc * BPC_2026, tasa }));

export interface EntradaCobroUruguay {
  /** Facturado en el mes, sin IVA (USD). */
  montoUsd: number;
  tipoCambio: number;
  comisionPorcentaje: number;
  comisionFijaUsd: number;
  regimen: keyof typeof REGIMENES_UY;
  /** Tasa efectiva de IRAE sobre lo facturado (%); solo si el régimen es IRAE. */
  tasaIrae: number;
  /** Aportes mensuales a BPS/FONASA o Caja Profesional (UYU). */
  aportes: number;
  /** Otros gastos mensuales (UYU). */
  gastos: number;
  hijos?: number;
  porcentajeDeduccionHijos?: 50 | 100;
}

export function calcularCobroUruguay(e: EntradaCobroUruguay) {
  const montoUsd = exigirRango(e.montoUsd, 'Monto facturado');
  const tipoCambio = exigirRango(e.tipoCambio, 'Tipo de cambio', 0.0001, 1e6);
  const porcentaje = exigirRango(e.comisionPorcentaje, 'Comisión (%)', 0, 100);
  const fija = exigirRango(e.comisionFijaUsd, 'Comisión fija');
  const aportes = exigirRango(e.aportes, 'Aportes');
  const gastos = exigirRango(e.gastos, 'Gastos');
  const hijos = Math.floor(exigirRango(e.hijos ?? 0, 'Hijos', 0, 20));
  const reparto = (e.porcentajeDeduccionHijos ?? 100) / 100;

  const facturado = redondear(montoUsd * tipoCambio);
  const comisiones = redondear(Math.min(montoUsd, (montoUsd * porcentaje) / 100 + fija) * tipoCambio);

  let baseImponible = 0;
  let tasaDeduccion = 0;
  let impuesto: number;
  if (e.regimen === 'irae') {
    impuesto = redondear((facturado * exigirRango(e.tasaIrae, 'Tasa efectiva de IRAE', 0, 25)) / 100);
  } else {
    baseImponible = redondear(facturado * 0.7);
    // 180 BPC anuales equivalen a 15 BPC mensuales.
    tasaDeduccion = facturado <= 15 * BPC_2026 ? 0.14 : 0.08;
    const deducciones = aportes + hijos * ((20 * BPC_2026) / 12) * reparto;
    impuesto = redondear(Math.max(0, impuestoProgresivo(baseImponible, escala) - deducciones * tasaDeduccion));
  }

  const neto = redondear(facturado - comisiones - impuesto - aportes - gastos);
  return {
    facturado, comisiones, baseImponible, tasaDeduccion, impuesto, aportes, gastos, neto,
    netoUsd: redondear(neto / tipoCambio),
    cargaImpositiva: facturado > 0 ? redondear(((impuesto + aportes) / facturado) * 100) : 0,
  };
}
