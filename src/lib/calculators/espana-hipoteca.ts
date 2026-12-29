/**
 * Cuota de hipoteca por el sistema de amortización francés - España.
 * Vigencia de los parámetros: 2026 (consultados el 29/12/2026).
 * Fuentes:
 * - Banco de España, tipos oficiales de referencia de noviembre de 2026: euríbor a un año 3,314 %
 *   (BOE-A-2026-25354, BOE 02/12/2026): https://www.boe.es/boe/dias/2026/12/02/pdfs/BOE-A-2026-25354.pdf
 * - Ley 5/2019, de contratos de crédito inmobiliario, art. 21.4 (en tipo variable el interés no puede
 *   ser negativo): https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814
 *
 * Fórmula: cuota = C · i / (1 − (1 + i)^−n), con i = TIN anual / 12 y n = número de meses.
 * Si i = 0, cuota = C / n.
 */
import { exigirRango, redondear } from './util';

export const EURIBOR_12M = { valor: 3.314, mes: 'noviembre de 2026' } as const;
export const TIPOS_INTERES = { fijo: 1, variable: 2 } as const;
export type TipoInteres = (typeof TIPOS_INTERES)[keyof typeof TIPOS_INTERES];

export interface EntradaHipoteca {
  /** Capital prestado en euros. */
  importe: number;
  anios: number;
  tipoInteres: TipoInteres;
  /** TIN anual en %, solo para tipo fijo. */
  tin: number;
  /** Euríbor y diferencial en %, solo para tipo variable. */
  euribor: number;
  diferencial: number;
}

/** Cuota mensual constante, sin redondear. `tinAnual` en %. */
export function cuotaFrancesa(importe: number, tinAnual: number, meses: number): number {
  const i = tinAnual / 100 / 12;
  return i === 0 ? importe / meses : (importe * i) / -Math.expm1(-meses * Math.log1p(i));
}

export function calcularHipoteca(e: EntradaHipoteca) {
  const importe = exigirRango(e.importe, 'Importe del préstamo', 1000, 1e8);
  const anios = exigirRango(e.anios, 'Plazo en años', 1, 50);
  if (!Number.isInteger(anios)) throw new RangeError('Plazo en años: debe ser un número entero.');

  let tin: number;
  if (e.tipoInteres === TIPOS_INTERES.fijo) {
    tin = exigirRango(e.tin, 'Tipo de interés (TIN)', 0, 30);
  } else if (e.tipoInteres === TIPOS_INTERES.variable) {
    const euribor = exigirRango(e.euribor, 'Euríbor', -5, 20);
    const diferencial = exigirRango(e.diferencial, 'Diferencial', 0, 10);
    tin = Math.max(0, euribor + diferencial);
  } else {
    throw new RangeError('Tipo de interés no válido.');
  }

  const meses = anios * 12;
  const i = tin / 100 / 12;
  const exacta = cuotaFrancesa(importe, tin, meses);
  const total = redondear(exacta * meses);

  // Primer año: se acumulan intereses y capital mes a mes, sin redondeos intermedios.
  let pendiente = importe;
  let interesesAnio1 = 0;
  for (let mes = 0; mes < 12; mes++) {
    const interes = pendiente * i;
    interesesAnio1 += interes;
    pendiente -= exacta - interes;
  }

  return {
    tin: Math.round(tin * 1000) / 1000,
    meses,
    cuota: redondear(exacta),
    primerInteres: redondear(importe * i),
    primeraAmortizacion: redondear(exacta - importe * i),
    interesesPrimerAnio: redondear(interesesAnio1),
    pendienteTrasPrimerAnio: redondear(Math.max(0, pendiente)),
    totalIntereses: redondear(total - importe),
    totalPagado: total,
  };
}
