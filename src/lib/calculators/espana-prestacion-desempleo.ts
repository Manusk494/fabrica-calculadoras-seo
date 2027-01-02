/**
 * Prestación contributiva por desempleo (paro) - España. Parámetros de 2027 (consultados el 02/01/2027).
 * Extinción de la relación laboral, Régimen General.
 * Fuentes:
 * - LGSS (RDL 8/2015), arts. 269 (duración), 270 (cuantía y topes), 273 (cotización) y DT 43.ª (MEI 2027:
 *   0,17 % a cargo del trabajador): https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724
 * - SEPE, cuantías anuales (IPREM 600 €, Ley 31/2022; topes 2027):
 *   https://www.sepe.es/HomeSepe/prestaciones-desempleo/Cuantias-anuales.html
 * - Orden PJC/297/2026, arts. 4 (4,70 % del trabajador) y 8 (se cotiza sobre la base reguladora). Es la orden
 *   de 2026; la de 2027 no se ha localizado publicada: https://www.boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7296.pdf
 * Nota: la página del SEPE muestra un 4,85 % (4,70 + MEI de 2026). Aquí se aplica el MEI que la LGSS fija para 2027.
 */
import { exigirRango, redondear } from './util';

export const IPREM_MENSUAL = 600;
/** Art. 270.3: el IPREM se incrementa en una sexta parte. */
export const IPREM_CON_SEXTA = (IPREM_MENSUAL * 7) / 6;
export const PORCENTAJE = { inicial: 0.7, posterior: 0.6 } as const;
export const DIAS_PRIMER_TRAMO = 180;
/** Contingencias comunes (4,70 %) + MEI del trabajador en 2027 (0,17 %). */
export const TIPO_COTIZACION = 0.0487;

/** Art. 269.1: [días cotizados mínimos, días de prestación], de mayor a menor. */
const ESCALA: readonly (readonly [number, number])[] = [
  [2160, 720], [1980, 660], [1800, 600], [1620, 540], [1440, 480], [1260, 420],
  [1080, 360], [900, 300], [720, 240], [540, 180], [360, 120],
];

export function duracionPrestacion(diasCotizados: number): number {
  const dias = Math.floor(exigirRango(diasCotizados, 'Días cotizados en los últimos 6 años', 0, 2192));
  return ESCALA.find(([desde]) => dias >= desde)?.[1] ?? 0;
}

/** Topes mensuales según hijos a cargo y jornada (porcentaje de la jornada completa). */
export function topesPrestacion(hijos: number, jornada = 100) {
  const n = Math.floor(exigirRango(hijos, 'Hijos a cargo', 0, 20));
  const base = (IPREM_CON_SEXTA * exigirRango(jornada, 'Porcentaje de jornada', 1, 100)) / 100;
  return {
    minimo: redondear(base * (n > 0 ? 1.07 : 0.8)),
    maximo: redondear(base * (n === 0 ? 1.75 : n === 1 ? 2 : 2.25)),
  };
}

export interface EntradaDesempleo {
  /** Media mensual de la base de cotización por desempleo de los últimos 180 días, sin horas extra. */
  baseReguladora: number;
  diasCotizados: number;
  hijos: number;
  /** Jornada media de los últimos 180 días, en % (100 = completa). */
  jornada: number;
}

export function calcularDesempleo(e: EntradaDesempleo) {
  const base = exigirRango(e.baseReguladora, 'Base reguladora mensual', 1, 100000);
  const duracionDias = duracionPrestacion(e.diasCotizados);
  const { minimo, maximo } = topesPrestacion(e.hijos, e.jornada);
  const cotizacion = redondear(base * TIPO_COTIZACION);

  const tramo = (porcentaje: number, dias: number) => {
    const bruto = dias > 0 ? redondear(Math.min(maximo, Math.max(minimo, base * porcentaje))) : 0;
    const cuota = dias > 0 ? cotizacion : 0;
    return { dias, bruto, cotizacion: cuota, neto: redondear(bruto - cuota) };
  };
  const inicial = tramo(PORCENTAJE.inicial, Math.min(duracionDias, DIAS_PRIMER_TRAMO));
  const posterior = tramo(PORCENTAJE.posterior, Math.max(0, duracionDias - DIAS_PRIMER_TRAMO));

  // El SEPE paga mensualidades de 30 días.
  const total = (campo: 'bruto' | 'cotizacion' | 'neto') =>
    redondear((inicial[campo] * inicial.dias + posterior[campo] * posterior.dias) / 30);

  return {
    duracionDias,
    minimo,
    maximo,
    inicial,
    posterior,
    totalBruto: total('bruto'),
    totalCotizacion: total('cotizacion'),
    totalNeto: total('neto'),
  };
}
