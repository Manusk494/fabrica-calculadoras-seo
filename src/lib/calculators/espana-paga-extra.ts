/**
 * Paga extra y prorrateo salarial - España. Vigencia 2027 (fuentes consultadas el 02/01/2027).
 * Importes brutos; no calcula IRPF ni cuotas a la Seguridad Social.
 * Supuesto: cada paga extra equivale a una mensualidad, es decir, bruto anual / (12 + número de extras).
 * La cuantía real la fija el convenio colectivo.
 * Fuentes:
 * - Estatuto de los Trabajadores (RDL 2/2015), art. 31 (mínimo dos pagas extra; prorrateo por convenio):
 *   https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430
 * - Real Decreto 1013/2026, SMI 2027, arts. 1 y 3 (1.286 €/mes; mínimo anual de 18.004 €):
 *   https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24189
 * - Ley General de la Seguridad Social (RDL 8/2015), art. 147.1 (las pagas extra cotizan prorrateadas):
 *   https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724
 */
import { exigirRango, redondear } from './util';

export const SMI_ANUAL_2027 = 18004;

export interface EntradaPagaExtra {
  brutoAnual: number;
  /** Pagas extra al año (mínimo legal: 2). */
  numeroExtras: number;
  /** true si las extras se cobran repartidas en las 12 mensualidades. */
  prorrateadas: boolean;
  /** 1: cada paga extra se genera en 12 meses; 2: en 6 meses. */
  devengo: 1 | 2;
  /** Días naturales generados de la próxima paga extra. */
  diasDevengados: number;
  /** Porcentaje de jornada (100 = jornada completa). */
  jornada: number;
}

export function calcularPagaExtra(e: EntradaPagaExtra) {
  const bruto = exigirRango(e.brutoAnual, 'Salario bruto anual');
  const extras = exigirRango(e.numeroExtras, 'Número de pagas extra', 2, 6);
  if (!Number.isInteger(extras)) throw new RangeError('Número de pagas extra: debe ser un número entero.');
  if (e.devengo !== 1 && e.devengo !== 2) throw new RangeError('Devengo de pagas extra no válido.');
  const dias = exigirRango(e.diasDevengados, 'Días generados', 0, 366);
  const jornada = exigirRango(e.jornada, 'Porcentaje de jornada', 1, 100);

  const importe = bruto / (12 + extras);
  const periodo = e.devengo === 1 ? 365 : 365 / 2;
  const smiAnual = redondear((SMI_ANUAL_2027 * jornada) / 100);

  return {
    importePagaExtra: redondear(importe),
    prorrataMensual: redondear((importe * extras) / 12),
    mensualidadSinProrrateo: redondear(importe),
    mensualidadProrrateada: redondear(bruto / 12),
    // Con las extras prorrateadas ya se cobran cada mes: no queda parte acumulada.
    extraAcumulada: e.prorrateadas ? 0 : redondear(importe * Math.min(1, dias / periodo)),
    smiAnual,
    diferenciaHastaSmi: redondear(Math.max(0, smiAnual - bruto)),
  };
}
