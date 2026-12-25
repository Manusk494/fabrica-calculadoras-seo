/**
 * Sueldo neto en relación de dependencia - Argentina, 2026 (mes del segundo semestre).
 * Fuentes (consultadas el 25/12/2026):
 * - ARCA, deducciones art. 30 y escala art. 94, período anual 2026. El valor anual / 12 es la porción
 *   mensual de julio a diciembre (acumulado de diciembre menos acumulado de junio, dividido 6):
 *   https://arca.gob.ar/gananciasYBienes/ganancias/personas-humanas-sucesiones-indivisas/deducciones/documentos/Deducciones-personales-art-30-liq-anual-2026.pdf
 *   https://arca.gob.ar/gananciasYBienes/ganancias/personas-humanas-sucesiones-indivisas/declaracion-jurada/documentos/Tabla-Art-94-LIG-liquidacion-anual-y-final-2026.pdf
 * - Ley 20.628 de Ganancias: doceava parte del aguinaldo en remuneración y deducciones:
 *   https://servicios.infoleg.gob.ar/infolegInternet/anexos/40000-44999/44911/texact.htm
 * - Aportes: Ley 24.241 art. 11 (11 %), Ley 19.032 art. 8 (3 %), Ley 23.660 art. 16 (3 %).
 * - Base imponible máxima de diciembre 2026, Res. ANSES 327/2026:
 *   https://www.boletinoficial.gob.ar/detalleAviso/primera/351086/20261201
 * - ARCA: el tope rige para SIPA, INSSJP y obra social:
 *   https://servicioscf.afip.gob.ar/publico/abc/ABCpaso2.aspx?cat=743
 */
import { exigirRango, impuestoProgresivo, redondear, type Tramo } from './util';

export const BASE_MAXIMA_APORTES = 4967183.95;
export const TASA_JUBILACION = 0.11;
export const TASA_INSSJP = 0.03;
export const TASA_OBRA_SOCIAL = 0.03;

/** Deducciones anuales 2026 (art. 30). La especial es la del apartado 2 (relación de dependencia). */
export const DEDUCCIONES_ANUALES_2026 = {
  noImponible: 6019671.36,
  conyuge: 5669323.06,
  hijo: 2859060.31,
  especial: 28894422.56,
};

/** Escala anual 2026 (art. 94) llevada a un mes. */
export const ESCALA_MENSUAL: readonly Tramo[] = (
  [
    [2336953.69, 0.05],
    [4673907.36, 0.09],
    [7010861.05, 0.12],
    [10516291.59, 0.15],
    [21032583.18, 0.19],
    [31548874.77, 0.23],
    [47323312.16, 0.27],
    [70984968.25, 0.31],
    [Infinity, 0.35],
  ] as const
).map(([hasta, tasa]) => ({ hasta: hasta / 12, tasa }));

export interface EntradaArgentina {
  sueldoBruto: number;
  conyugeACargo: boolean;
  hijos: number;
  porcentajeDeduccionHijos: 50 | 100;
}

export function calcularAportes(sueldoBruto: number) {
  const base = Math.min(sueldoBruto, BASE_MAXIMA_APORTES);
  const jubilacion = redondear(base * TASA_JUBILACION);
  const inssjp = redondear(base * TASA_INSSJP);
  const obraSocial = redondear(base * TASA_OBRA_SOCIAL);
  return { jubilacion, inssjp, obraSocial, total: redondear(jubilacion + inssjp + obraSocial) };
}

export function calcularArgentina(e: EntradaArgentina) {
  const bruto = exigirRango(e.sueldoBruto, 'Sueldo bruto mensual');
  const hijos = Math.floor(exigirRango(e.hijos, 'Hijos a cargo', 0, 20));
  const aportes = calcularAportes(bruto);

  const d = DEDUCCIONES_ANUALES_2026;
  const deducciones =
    (d.noImponible + d.especial + (e.conyugeACargo ? d.conyuge : 0) +
      hijos * d.hijo * (e.porcentajeDeduccionHijos / 100)) / 12;
  // Se suma 1/12 de aguinaldo tanto a la ganancia como a las deducciones.
  const baseImponible = redondear(Math.max(0, bruto - aportes.total - deducciones) * (13 / 12));
  const ganancias = redondear(impuestoProgresivo(baseImponible, ESCALA_MENSUAL));
  const totalDescuentos = redondear(aportes.total + ganancias);

  return {
    bruto,
    ...aportes,
    totalAportes: aportes.total,
    baseImponible,
    ganancias,
    totalDescuentos,
    neto: redondear(bruto - totalDescuentos),
    tasaEfectiva: bruto > 0 ? (totalDescuentos / bruto) * 100 : 0,
  };
}
