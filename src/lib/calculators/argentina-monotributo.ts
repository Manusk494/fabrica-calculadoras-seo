/**
 * Monotributo (Régimen Simplificado, Ley 24.977) - Argentina: categoría y cuota mensual.
 * VIGENCIA: valores de aplicación desde el 01/08/2026 (consultados el 30/12/2026).
 * ARCA los actualiza en enero y julio, con efecto desde febrero y agosto: revisar en febrero de 2027.
 * Fuentes oficiales:
 * - Categorías, topes, cuotas y excepciones: https://www.arca.gob.ar/monotributo/categorias.asp
 * - Parámetros: https://arca.gob.ar/monotributo/ayuda/parametros.asp
 * - Recategorización (febrero y agosto): https://arca.gob.ar/monotributo/ayuda/recategorizacion.asp
 * - Exclusión: https://arca.gob.ar/monotributo/ayuda/exclusion.asp
 */
import { exigirRango, redondear } from './util';

export const PRECIO_UNITARIO_MAXIMO = 716_840.77;

// [letra, ingresos, m², kWh, alquileres, impuesto servicios, impuesto bienes, SIPA, obra social]
const TABLA = [
  ['A', 12_009_410.45, 30, 3330, 2_792_886.15, 5_585.77, 5_585.77, 18_246.86, 25_694.55],
  ['B', 17_595_182.74, 45, 5000, 2_792_886.15, 10_612.98, 10_612.98, 20_071.55, 25_694.55],
  ['C', 24_670_494.31, 60, 6700, 3_816_944.41, 18_246.86, 16_757.32, 22_078.71, 25_694.55],
  ['D', 30_628_651.43, 85, 10000, 3_816_944.41, 29_790.79, 27_742.67, 24_286.58, 30_535.56],
  ['E', 36_028_231.33, 110, 13000, 4_841_002.66, 55_857.73, 44_313.79, 26_715.24, 37_238.48],
  ['F', 45_151_659.41, 150, 16500, 4_841_002.66, 78_573.2, 57_719.64, 29_386.76, 42_824.25],
  ['G', 53_995_798.87, 200, 20000, 5_771_964.69, 142_995.76, 71_497.87, 41_141.46, 46_175.72],
  ['H', 81_924_660.37, 200, 20000, 8_378_658.45, 409_623.31, 204_811.64, 57_598.04, 55_485.33],
  ['I', 91_699_761.9, 200, 20000, 8_378_658.45, 814_591.79, 325_836.71, 80_637.26, 68_518.81],
  ['J', 105_012_519.2, 200, 20000, 8_378_658.45, 977_510.14, 391_004.07, 112_892.16, 76_897.46],
  ['K', 126_610_838.75, 200, 20000, 8_378_658.45, 1_368_514.2, 456_171.4, 158_049.02, 87_882.82],
] as const;

export const CATEGORIAS = TABLA.map(
  ([letra, ingresos, superficie, energia, alquileres, impuestoServicios, impuestoBienes, sipa, obraSocial]) => ({
    letra, ingresos, superficie, energia, alquileres, impuestoServicios, impuestoBienes, sipa, obraSocial,
  }),
);

export const ACTIVIDADES = { servicios: 1, bienes: 2 } as const;
/** general: paga todo; otroRegimen: ya aporta (p. ej. relación de dependencia); jubilado: sin obra social. */
export const CONDICIONES = { general: 1, otroRegimen: 2, jubilado: 3 } as const;

export interface EntradaMonotributo {
  actividad: keyof typeof ACTIVIDADES;
  condicion: keyof typeof CONDICIONES;
  /** Ingresos brutos de los últimos 12 meses (ARS). */
  ingresos: number;
  /** Superficie afectada en m² (0 si no hay local). */
  superficie: number;
  /** kWh consumidos en 12 meses. */
  energia: number;
  /** Alquileres devengados en 12 meses (ARS). */
  alquileres: number;
  /** Precio unitario máximo de venta (ARS); solo se evalúa en venta de cosas muebles. */
  precioUnitario?: number;
  /** Ciudad de hasta 40.000 habitantes: la superficie no se considera. */
  localidadChica?: boolean;
  /** Adherentes a la obra social. */
  adherentes?: number;
}

export function calcularMonotributo(e: EntradaMonotributo) {
  const ingresos = exigirRango(e.ingresos, 'Ingresos brutos');
  const superficie = e.localidadChica ? 0 : exigirRango(e.superficie, 'Superficie');
  const energia = exigirRango(e.energia, 'Energía eléctrica');
  const alquileres = exigirRango(e.alquileres, 'Alquileres');
  const precio = e.actividad === 'bienes' ? exigirRango(e.precioUnitario ?? 0, 'Precio unitario') : 0;
  const adherentes = exigirRango(e.adherentes ?? 0, 'Adherentes', 0, 20);
  if (!Number.isInteger(adherentes)) throw new RangeError('Adherentes: debe ser un número entero.');

  const valores = { ingresos, superficie, energia, alquileres };
  const nombres = { ingresos: 'ingresos brutos', superficie: 'superficie', energia: 'energía eléctrica', alquileres: 'alquileres' };
  const claves = Object.keys(valores) as (keyof typeof valores)[];
  const maxima = CATEGORIAS[CATEGORIAS.length - 1]!;

  const excedidos: string[] = claves.filter((k) => valores[k] > maxima[k]).map((k) => nombres[k]);
  if (precio > PRECIO_UNITARIO_MAXIMO) excedidos.push('precio unitario de venta');
  if (excedidos.length) {
    throw new RangeError(`Quedás fuera del Monotributo: superás el máximo de ${excedidos.join(', ')}.`);
  }

  // La categoría es la más alta que exija cualquiera de los parámetros (los topes son inclusivos).
  const indices = claves.map((k) => CATEGORIAS.findIndex((c) => valores[k] <= c[k]));
  const indice = Math.max(...indices);
  const cat = CATEGORIAS[indice]!;

  const impuesto = e.actividad === 'servicios' ? cat.impuestoServicios : cat.impuestoBienes;
  const sipa = e.condicion === 'otroRegimen' ? 0 : cat.sipa;
  const obraSocial = e.condicion === 'general' ? redondear(cat.obraSocial * (1 + adherentes)) : 0;
  const cuota = redondear(impuesto + sipa + obraSocial);

  return {
    categoria: cat.letra,
    determinadaPor: claves.filter((_, i) => indices[i] === indice).map((k) => nombres[k]),
    impuesto,
    sipa,
    obraSocial,
    cuota,
    cuotaAnual: redondear(cuota * 12),
    topeIngresos: cat.ingresos,
    margenIngresos: redondear(cat.ingresos - ingresos),
  };
}
