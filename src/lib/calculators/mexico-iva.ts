/**
 * IVA (16 % y estímulo fronterizo de 8 %) - México, ejercicios 2026 y 2027.
 * Parámetros verificados el 29/12/2026.
 * Fuentes:
 * - Ley del IVA (última reforma DOF 12/11/2021), art. 1o (tasa general de 16 %):
 *   https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf
 * - Decreto de estímulos fiscales región fronteriza norte (DOF 31/12/2018), arts. décimo primero a
 *   décimo tercero (crédito de 50 % de la tasa): https://sidof.segob.gob.mx/notas/docFuente/5547485
 * - Decreto de estímulos fiscales región fronteriza sur (DOF 30/12/2020), arts. décimo a décimo segundo:
 *   https://sidof.segob.gob.mx/notas/docFuente/5609182
 * - Prórroga de ambos estímulos hasta el 31/12/2027 (DOF 28/12/2026):
 *   https://dof.gob.mx/nota_detalle.php?codigo=5809123&fecha=28/12/2026
 */
import { exigirRango, redondear } from './util';

export const TASA_IVA_GENERAL = 16;
export const TASA_IVA_FRONTERA = 8;

export function calcularIva(e: { importe: number; tasa: number; incluyeIva: boolean }) {
  const importe = redondear(exigirRango(e.importe, 'Importe'));
  if (e.tasa !== TASA_IVA_GENERAL && e.tasa !== TASA_IVA_FRONTERA) {
    throw new RangeError('Tasa de IVA: elige 16 % u 8 %.');
  }
  const factor = e.tasa / 100;
  // Al desglosar, el IVA es la diferencia para que subtotal + IVA cuadre con el total.
  const subtotal = e.incluyeIva ? redondear(importe / (1 + factor)) : importe;
  const iva = e.incluyeIva ? redondear(importe - subtotal) : redondear(importe * factor);
  const total = e.incluyeIva ? importe : redondear(importe + iva);
  return { subtotal, iva, total, tasa: e.tasa };
}
