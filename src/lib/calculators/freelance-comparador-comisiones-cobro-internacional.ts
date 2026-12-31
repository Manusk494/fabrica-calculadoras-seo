/**
 * Comparador de comisiones de cobro internacional (tres opciones editables).
 * VIGENCIA de los valores de referencia: verificados el 31/12/2026. Son editables.
 * Fuentes:
 * - Wise, precios: https://wise.com/us/pricing/
 * - Payoneer, precios: https://www.payoneer.com/about/pricing/
 * - Colombia, GMF (ET art. 879), DIAN: https://www.dian.gov.co/
 */
import { exigirRango, redondear } from './util';

export interface OpcionCobro {
  comisionPorcentaje: number;
  comisionFijaUsd: number;
  /** Margen de conversión o de retiro (%), sobre el saldo ya descontadas las comisiones. */
  margen: number;
}

export interface EntradaComparador {
  montoUsd: number;
  /** Unidades de moneda local por dólar. */
  tipoCambio: number;
  /** Impuesto bancario sobre el importe convertido (%). */
  impuestoBancario?: number;
  opciones: readonly OpcionCobro[];
}

export function compararCobros(e: EntradaComparador) {
  const montoUsd = exigirRango(e.montoUsd, 'Monto a cobrar', 0, 1e9);
  const tipoCambio = exigirRango(e.tipoCambio, 'Tipo de cambio', 0.0001, 1e6);
  const impuesto = exigirRango(e.impuestoBancario ?? 0, 'Impuesto bancario (%)', 0, 100);
  if (e.opciones.length < 2) throw new RangeError('Se necesitan al menos dos opciones para comparar.');

  const resultados = e.opciones.map((o, indice) => {
    const porcentaje = exigirRango(o.comisionPorcentaje, 'Comisión (%)', 0, 100);
    const fija = exigirRango(o.comisionFijaUsd, 'Comisión fija');
    const margen = exigirRango(o.margen, 'Margen (%)', 0, 100);
    const saldo = Math.max(0, montoUsd - (montoUsd * porcentaje) / 100 - fija);
    const neto = saldo * (1 - margen / 100) * (1 - impuesto / 100);
    return { indice, netoUsd: redondear(neto), netoLocal: redondear(neto * tipoCambio) };
  });

  const orden = [...resultados].sort((a, b) => b.netoUsd - a.netoUsd || a.indice - b.indice);
  const mejor = orden[0]!;
  const segunda = orden[1]!;
  const peor = orden[orden.length - 1]!;
  return {
    resultados,
    mejor,
    segunda,
    peor,
    empate: mejor.netoUsd === segunda.netoUsd,
    diferenciaSegundaUsd: redondear(mejor.netoUsd - segunda.netoUsd),
    diferenciaPeorUsd: redondear(mejor.netoUsd - peor.netoUsd),
    diferenciaPeorLocal: redondear(mejor.netoLocal - peor.netoLocal),
  };
}
