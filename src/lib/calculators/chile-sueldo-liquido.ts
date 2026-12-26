/**
 * Sueldo líquido e Impuesto Único de Segunda Categoría - Chile, remuneraciones de diciembre de 2026.
 * Fuentes (consultadas el 26/12/2026):
 * - SII, tabla mensual del impuesto, diciembre 2026:
 *   https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto2026.htm
 * - SII, UF al 31/12/2026: https://www.sii.cl/valores_y_fechas/uf/uf2026.htm
 * - Superintendencia de Pensiones, topes imponibles 2026 (90 UF y 135,2 UF):
 *   https://www.spensiones.cl/portal/institucional/594/w3-article-16921.html
 * - Superintendencia de Pensiones, cotización obligatoria del 10 %:
 *   https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9908.html
 * - Superintendencia de Pensiones, comisiones de las AFP:
 *   https://www.spensiones.cl/portal/institucional/594/w3-article-2815.html
 * - Ley 19.728, arts. 5, 6 y 53 (seguro de cesantía: 0,6 %, máximo 11 años, rebaja tributaria):
 *   https://www.bcn.cl/leychile/navegar?idNorma=184979
 * - SII, Circular 59 de 2001: https://www.sii.cl/documentos/circulares/2001/circu59.htm
 * - SII, rebaja de la cotización de salud, con tope del 7 % del máximo imponible:
 *   https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_1468.htm
 *   (la página cita el tope antiguo de 84,3 UF; aquí se usa el vigente de 90 UF).
 *
 * Los topes se convierten con la UF del último día del mes anterior al pago:
 * la remuneración de diciembre se paga con la UF del 31/12/2026.
 */
import { exigirRango } from './util';

export const UF_CL = 41678.5;
export const UTM_CL = 72802;
export const TOPE_PREVISIONAL_CL = Math.round(90 * UF_CL);
export const TOPE_CESANTIA_CL = Math.round(135.2 * UF_CL);

/** Comisiones en puntos básicos (46 = 0,46 %). */
export const AFPS = [
  { nombre: 'Capital', comision: 144 },
  { nombre: 'Cuprum', comision: 144 },
  { nombre: 'Habitat', comision: 127 },
  { nombre: 'Modelo', comision: 58 },
  { nombre: 'PlanVital', comision: 116 },
  { nombre: 'Provida', comision: 145 },
  { nombre: 'Uno', comision: 46 },
] as const;

/** Tabla mensual del SII: [desde (exclusivo), factor, cantidad a rebajar] en pesos. */
const TABLA = [
  [22568620, 0.4, 2826173.64],
  [8736240, 0.35, 1697742.64],
  [6552180, 0.304, 1295875.6],
  [5096140, 0.23, 811014.28],
  [3640100, 0.135, 326880.98],
  [2184060, 0.08, 126675.48],
  [982827, 0.04, 39313.08],
] as const;

export function impuestoSegundaCategoria(base: number): number {
  const tramo = TABLA.find(([desde]) => base > desde);
  if (!tramo) return 0;
  const [, factor, rebaja] = tramo;
  return Math.round(base * factor - rebaja);
}

const porcentaje = (monto: number, puntosBasicos: number): number =>
  Math.round((monto * puntosBasicos) / 10000);

export interface EntradaChile {
  /** Total de haberes imponibles del mes (sueldo, gratificación, comisiones, etc.). */
  sueldoImponible: number;
  /** Haberes no imponibles ni tributables (colación, movilización). */
  noImponible?: number;
  /** Posición en AFPS. */
  afp: number;
  /** Valor del plan de Isapre en UF; 0 para Fonasa. */
  planIsapreUf?: number;
  /** Verdadero si se descuenta el 0,6 % (contrato indefinido con menos de 11 años). */
  cotizaCesantia?: boolean;
}

export function calcularChile(e: EntradaChile) {
  const imponible = exigirRango(e.sueldoImponible, 'Sueldo imponible', 1);
  const noImponible = exigirRango(e.noImponible ?? 0, 'Haberes no imponibles');
  const planUf = exigirRango(e.planIsapreUf ?? 0, 'Plan de Isapre en UF', 0, 100);
  const afp = AFPS[e.afp];
  if (!afp) throw new RangeError('AFP: selecciona una opción válida.');

  const basePrevisional = Math.min(imponible, TOPE_PREVISIONAL_CL);
  const pension = porcentaje(basePrevisional, 1000);
  const comision = porcentaje(basePrevisional, afp.comision);
  const saludLegal = porcentaje(basePrevisional, 700);
  const salud = Math.max(saludLegal, Math.round(planUf * UF_CL));
  const cesantia = (e.cotizaCesantia ?? true)
    ? porcentaje(Math.min(imponible, TOPE_CESANTIA_CL), 60)
    : 0;

  const saludRebajable = Math.min(salud, porcentaje(TOPE_PREVISIONAL_CL, 700));
  const baseTributable = Math.max(0, imponible - pension - comision - saludRebajable - cesantia);
  const impuesto = impuestoSegundaCategoria(baseTributable);
  const totalDescuentos = pension + comision + salud + cesantia + impuesto;

  return {
    imponible, noImponible, afp: afp.nombre, comisionTasa: afp.comision / 10000,
    pension, comision, salud, adicionalSalud: salud - saludLegal, cesantia,
    baseTributable, impuesto, totalDescuentos,
    liquido: imponible + noImponible - totalDescuentos,
  };
}
