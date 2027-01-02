/**
 * IVA (22 % y tasa mínima 10 %) - Uruguay, vigencia 2027.
 * Parámetros verificados el 02/01/2027.
 * Fuentes:
 * - IMPO, Texto Ordenado DGI 2023 (Decreto 101/024), Título 10, art. 34 (básica 22 % y mínima 10 %):
 *   https://www.impo.com.uy/bases/todgi2023/101-2024/34_T10
 * - IMPO, Título 10, art. 36 (bienes y servicios a la tasa mínima):
 *   https://www.impo.com.uy/bases/todgi2023/101-2024/36_T10
 * - DGI, bienes y servicios gravados a la tasa básica:
 *   https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/son-bienes-servicios-gravados-tasa-basica-del-22
 */
import { exigirRango, redondear } from './util';

export const TASA_IVA_BASICA_UY = 22;
export const TASA_IVA_MINIMA_UY = 10;

const TASAS: readonly number[] = [TASA_IVA_BASICA_UY, TASA_IVA_MINIMA_UY];

export function calcularIvaUruguay(e: { importe: number; tasa: number; incluyeIva: boolean }) {
  const importe = redondear(exigirRango(e.importe, 'Importe'));
  if (!TASAS.includes(e.tasa)) {
    throw new RangeError('Tasa de IVA: elige 22 % o 10 %.');
  }
  const factor = e.tasa / 100;
  // Al desglosar, el IVA es la diferencia para que neto + IVA cuadre con el total.
  const subtotal = e.incluyeIva ? redondear(importe / (1 + factor)) : importe;
  const iva = e.incluyeIva ? redondear(importe - subtotal) : redondear(importe * factor);
  const total = e.incluyeIva ? importe : redondear(importe + iva);
  return { subtotal, iva, total, tasa: e.tasa };
}
