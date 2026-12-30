/**
 * IVA (21 %, 10,5 % y 27 %) - Argentina, vigencia 2026.
 * Parámetros verificados el 30/12/2026.
 * Fuentes:
 * - Ley 23.349 de IVA (t.o. 1997), texto actualizado en InfoLeg: art. 28 (alícuota general de 21 %,
 *   incrementada de 27 % y reducida equivalente al 50 % de la general) y art. 3 inc. e) puntos 4 a 6:
 *   https://servicios.infoleg.gob.ar/infolegInternet/anexos/40000-44999/42701/texact.htm
 * - ARCA, Libro IVA Digital, tabla de alícuotas:
 *   https://arca.gob.ar/libro-iva-digital/documentos/Libro-IVA-Digital-Tablas-del-Sistema.pdf
 * La ley no fija topes de importe para estas alícuotas.
 */
import { exigirRango, redondear } from './util';

export const TASAS_IVA_ARGENTINA = { general: 21, reducida: 10.5, incrementada: 27 } as const;

export function calcularIvaArgentina(e: { importe: number; tasa: number; incluyeIva: boolean }) {
  const importe = redondear(exigirRango(e.importe, 'Importe'));
  if (!Object.values<number>(TASAS_IVA_ARGENTINA).includes(e.tasa)) {
    throw new RangeError('Alícuota de IVA: elegí 21 %, 10,5 % o 27 %.');
  }
  // En centavos y por mil, para que los medios centavos (frecuentes con 10,5 %) redondeen hacia arriba.
  const centavos = Math.round(importe * 100);
  const porMil = e.tasa * 10;
  // Al desglosar, el IVA es la diferencia para que neto + IVA cuadre con el total.
  const neto = e.incluyeIva ? Math.round((centavos * 1000) / (1000 + porMil)) : centavos;
  const iva = e.incluyeIva ? centavos - neto : Math.round((centavos * porMil) / 1000);
  return { subtotal: neto / 100, iva: iva / 100, total: (neto + iva) / 100, tasa: e.tasa };
}
