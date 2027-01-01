/**
 * España: cuota de autónomos por ingresos reales (RETA). Vigencia 2027, revisado el 01/01/2027.
 *
 * Fuentes oficiales:
 * - Real Decreto-ley 46/2026, art. 3 (convalidado, BOE-A-2026-27038): en 2027 se aplican las tablas de 2025;
 *   la base máxima de los tramos 11 y 12 sube al tope del Régimen General.
 *   https://www.boe.es/eli/es/rdl/2026/12/15/46
 * - Real Decreto-ley 13/2022, disposición transitoria 1.ª (tramos y bases).
 *   https://www.boe.es/buscar/act.php?id=BOE-A-2022-12482
 * - Boletín de Noticias RED 17/2026 de la Seguridad Social (base máxima 2027: 5.341,20 €).
 * - Orden PJC/297/2026 (tipos: 28,30 % + 1,30 % + 0,90 % + 0,10 %). Al 01/01/2027 la orden de
 *   cotización de 2027 sigue en proyecto (mantiene estos tipos): revisar cuando se publique.
 *   https://www.boe.es/eli/es/o/2026/03/30/pjc297/dof/spa/pdf
 * - LGSS, disposición transitoria 43.ª (MEI 2027: 1 %) y art. 308.1.c (rendimiento computable y 7 %).
 *   https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724
 *
 * Alcance: autónomo persona física en estimación directa. No cubre societarios, familiares
 * colaboradores, estimación objetiva, pluriactividad ni bonificaciones.
 */
import { exigirRango, redondear } from './util';

export const TIPOS_RETA = {
  contingenciasComunes: 0.283,
  contingenciasProfesionales: 0.013,
  ceseActividad: 0.009,
  formacionProfesional: 0.001,
  mei: 0.01,
} as const;
export const TIPO_TOTAL_RETA = 0.316;
export const DEDUCCION_GASTOS_GENERICOS = 0.07;
export const BASE_MAXIMA_2027 = 5341.2;

export interface TramoAutonomos {
  nombre: string;
  /** Límite superior de rendimiento neto mensual (incluido, salvo en el tramo reducido 3). */
  hasta: number;
  baseMinima: number;
  baseMaxima: number;
}

const t = (nombre: string, hasta: number, baseMinima: number, baseMaxima: number): TramoAutonomos =>
  ({ nombre, hasta, baseMinima, baseMaxima });

export const TRAMOS_2027: readonly TramoAutonomos[] = [
  t('Reducido 1', 670, 653.59, 718.94),
  t('Reducido 2', 900, 718.95, 900),
  t('Reducido 3', 1166.7, 849.67, 1166.7),
  t('General 1', 1300, 950.98, 1300),
  t('General 2', 1500, 960.78, 1500),
  t('General 3', 1700, 960.78, 1700),
  t('General 4', 1850, 1143.79, 1850),
  t('General 5', 2030, 1209.15, 2030),
  t('General 6', 2330, 1274.51, 2330),
  t('General 7', 2760, 1356.21, 2760),
  t('General 8', 3190, 1437.91, 3190),
  t('General 9', 3620, 1519.61, 3620),
  t('General 10', 4050, 1601.31, 4050),
  t('General 11', 6000, 1732.03, BASE_MAXIMA_2027),
  t('General 12', Infinity, 1928.1, BASE_MAXIMA_2027),
];

export function tramoPorRendimiento(rendimientoMensual: number): TramoAutonomos {
  // El tramo reducido 3 es «< 1.166,70»: ese importe exacto ya pertenece al general 1.
  return TRAMOS_2027.find((x) =>
    x.nombre === 'Reducido 3' ? rendimientoMensual < x.hasta : rendimientoMensual <= x.hasta,
  )!;
}

export const cuotaDeBase = (base: number): number => redondear(base * TIPO_TOTAL_RETA);

export interface EntradaAutonomos {
  /** Ingresos sin IVA obtenidos en los meses de alta. */
  ingresos: number;
  /** Gastos deducibles del mismo periodo, sin contar las cuotas de autónomos. */
  gastos: number;
  /** Meses de alta en el año (1 a 12). */
  meses: number;
}

export function calcularCuotaAutonomos({ ingresos, gastos, meses }: EntradaAutonomos) {
  exigirRango(ingresos, 'Ingresos');
  exigirRango(gastos, 'Gastos');
  exigirRango(meses, 'Meses de alta', 1, 12);
  // Neto antes de restar las cuotas = neto fiscal + cuotas (art. 308.1.c LGSS).
  const neto = Math.max(0, ingresos - gastos);
  const rendimientoMensual = redondear((neto * (1 - DEDUCCION_GASTOS_GENERICOS)) / meses);
  const tramo = tramoPorRendimiento(rendimientoMensual);
  const cuotaMinima = cuotaDeBase(tramo.baseMinima);
  return {
    rendimientoMensual,
    tramo: tramo.nombre,
    baseMinima: tramo.baseMinima,
    baseMaxima: tramo.baseMaxima,
    cuotaMinima,
    cuotaMaxima: cuotaDeBase(tramo.baseMaxima),
    totalPeriodo: redondear(cuotaMinima * meses),
  };
}
