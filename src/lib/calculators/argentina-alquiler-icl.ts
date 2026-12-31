/**
 * Actualización de alquiler por ICL o IPC - Argentina, vigencia 2026.
 * Parámetros verificados el 31/12/2026.
 *
 * Nuevo alquiler = alquiler actual x (índice final / índice inicial).
 *
 * Fuentes:
 * - BCRA, Comunicación "A" 7096 (2020): el factor de ajuste del ICL es el cociente entre el índice
 *   del día de actualización y el del día de inicio:
 *   https://www.bcra.gob.ar/archivos/Pdfs/comytexord/A7096.pdf
 * - BCRA, serie diaria del ICL (base 30/06/2020 = 1):
 *   https://www.bcra.gob.ar/archivos/Pdfs/PublicacionesEstadisticas/diar_icl.xls
 * - INDEC, IPC nacional, nivel general (base diciembre 2016 = 100):
 *   https://www.indec.gob.ar/ftp/cuadros/economia/serie_ipc_divisiones.csv
 * - DNU 70/2023, arts. 249 y 257 (art. 1199 del Código Civil y Comercial): índice de ajuste pactado
 *   libremente. No fija topes ni periodicidad:
 *   https://servicios.infoleg.gob.ar/infolegInternet/anexos/395000-399999/395521/norma.htm
 *
 * No calcula el coeficiente de la Ley 27.737 (contratos firmados del 18/10/2023 al 28/12/2023).
 */
import { exigirRango, redondear } from './util';

export const INDICES_ALQUILER = { icl: 1, ipc: 2 } as const;
export type IndiceAlquiler = keyof typeof INDICES_ALQUILER;

export interface EntradaAlquiler {
  montoActual: number;
  /** Valor del índice en la fecha (ICL) o mes (IPC) de partida. */
  indiceInicial: number;
  /** Valor del índice en la fecha (ICL) o mes (IPC) de actualización. */
  indiceFinal: number;
}

function exigirIndice(valor: number, etiqueta: string): number {
  if (!Number.isFinite(valor) || valor <= 0 || valor > 1e12) {
    throw new RangeError(`${etiqueta}: ingresá un valor mayor que cero.`);
  }
  return valor;
}

export function calcularAlquiler(e: EntradaAlquiler) {
  const montoActual = redondear(exigirRango(e.montoActual, 'Alquiler actual'));
  const inicial = exigirIndice(e.indiceInicial, 'Índice inicial');
  const final = exigirIndice(e.indiceFinal, 'Índice final');
  // Se redondea solo el resultado, no el coeficiente.
  const nuevoAlquiler = redondear((montoActual * final) / inicial);
  return {
    montoActual,
    nuevoAlquiler,
    diferencia: redondear(nuevoAlquiler - montoActual),
    variacion: redondear((final / inicial - 1) * 100),
  };
}
