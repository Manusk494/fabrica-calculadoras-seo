/**
 * Salario neto y retención en la fuente (Procedimiento 1) - Colombia, año gravable 2026.
 * Fuentes (consultadas en diciembre de 2026):
 * - DIAN, Resolución 238 de 2025 (UVT 2026):
 *   https://normograma.dian.gov.co/dian/compilacion/docs/resolucion_dian_0238_2025.htm
 * - Decreto 159 de 2026 (salario mínimo 2026):
 *   https://www.cancilleria.gov.co/normograma/compilacion/docs/decreto_0159_2026.htm
 * - Decreto 1470 de 2025 (auxilio de transporte 2026):
 *   https://www.cancilleria.gov.co/normograma/compilacion/docs/decreto_1470_2025.htm
 * - Ley 1122 de 2007, art. 10 (salud, 4 % a cargo del empleado):
 *   http://www.secretariasenado.gov.co/senado/basedoc/ley_1122_2007.html
 * - Ley 797 de 2003 (pensión, Fondo de Solidaridad, tope de 25 SMMLV, salario integral):
 *   https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=7223
 * - Estatuto Tributario, arts. 55 y 56 (aportes no gravados), 119 (vivienda), 383, 387 y 388:
 *   http://www.secretariasenado.gov.co/senado/basedoc/estatuto_tributario_pr015.html
 * - Decreto 359 de 2020 (tabla del art. 383):
 *   https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=110434
 * - Decreto 2231 de 2023 (renta exenta del 25 % y límites de 40 % y 1.340 UVT):
 *   https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=227330
 *
 * Supuesto: los límites anuales (790, 1.340 y 1.200 UVT) se aplican por doceavas partes.
 * La Ley 2381 de 2024 (reforma pensional) rige desde el 01/04/2027 y no se aplica aquí.
 */
import { exigirRango, redondear } from './util';

export const UVT_2026 = 52374;
export const SMMLV_2026 = 1750905;
export const AUXILIO_TRANSPORTE_2026 = 249095;
export const TOPE_IBC_2026 = 25 * SMMLV_2026;
/** Salario integral mínimo: 10 SMMLV más 30 % de factor prestacional. */
export const MINIMO_INTEGRAL_2026 = 13 * SMMLV_2026;

const TASA_SALUD = 0.04;
const TASA_PENSION = 0.04;

/** Art. 383 ET: [desde (UVT), tarifa marginal, UVT fijas]. */
const TABLA_383 = [
  [2300, 0.39, 770],
  [945, 0.37, 268],
  [640, 0.35, 162],
  [360, 0.33, 69],
  [150, 0.28, 10],
  [95, 0.19, 0],
] as const;

/** Retención en pesos para una base gravable mensual en pesos. */
export function retencionArt383(base: number): number {
  const uvt = base / UVT_2026;
  const tramo = TABLA_383.find(([desde]) => uvt > desde);
  if (!tramo) return 0;
  const [desde, tasa, fijo] = tramo;
  return redondear((base - desde * UVT_2026) * tasa + fijo * UVT_2026);
}

/** Aporte al Fondo de Solidaridad Pensional según el ingreso base de cotización. */
export function tasaFondoSolidaridad(ibc: number): number {
  const s = ibc / SMMLV_2026;
  if (s < 4) return 0;
  if (s < 16) return 0.01;
  if (s < 17) return 0.012;
  if (s < 18) return 0.014;
  if (s < 19) return 0.016;
  if (s <= 20) return 0.018;
  return 0.02;
}

export interface EntradaColombia {
  salario: number;
  salarioIntegral?: boolean;
  /** Tiene dependientes en los términos del art. 387 ET. */
  dependientes?: boolean;
  /** Pago mensual de medicina prepagada o seguro de salud. */
  medicinaPrepagada?: number;
  /** Intereses mensuales de crédito de vivienda. */
  interesesVivienda?: number;
}

export function calcularColombia(e: EntradaColombia) {
  const integral = e.salarioIntegral ?? false;
  const salario = exigirRango(
    e.salario,
    integral ? 'Salario integral' : 'Salario mensual',
    integral ? MINIMO_INTEGRAL_2026 : SMMLV_2026,
  );
  const prepagada = exigirRango(e.medicinaPrepagada ?? 0, 'Medicina prepagada');
  const intereses = exigirRango(e.interesesVivienda ?? 0, 'Intereses de vivienda');

  const auxilio = !integral && salario <= 2 * SMMLV_2026 ? AUXILIO_TRANSPORTE_2026 : 0;
  const ibc = Math.min(integral ? salario * 0.7 : salario, TOPE_IBC_2026);
  const salud = redondear(ibc * TASA_SALUD);
  const pension = redondear(ibc * TASA_PENSION);
  const fspTasa = tasaFondoSolidaridad(ibc);
  const fsp = redondear(ibc * fspTasa);

  const ingresos = salario + auxilio;
  const ingresoNeto = ingresos - salud - pension - fsp;
  const deducciones =
    (e.dependientes ? Math.min(ingresos * 0.1, 32 * UVT_2026) : 0) +
    Math.min(prepagada, 16 * UVT_2026) +
    Math.min(intereses, 100 * UVT_2026);
  const exenta = Math.min(Math.max(0, ingresoNeto - deducciones) * 0.25, (790 * UVT_2026) / 12);
  const beneficios = redondear(
    Math.min(deducciones + exenta, ingresoNeto * 0.4, (1340 * UVT_2026) / 12),
  );
  const base = redondear(ingresoNeto - beneficios);
  const retencion = retencionArt383(base);
  const totalDescuentos = redondear(salud + pension + fsp + retencion);

  return {
    salario, auxilio, ibc: redondear(ibc), salud, pension, fsp, fspTasa,
    deducciones: redondear(deducciones),
    rentaExenta: redondear(exenta),
    beneficios, base, retencion, totalDescuentos,
    neto: redondear(ingresos - totalDescuentos),
  };
}
