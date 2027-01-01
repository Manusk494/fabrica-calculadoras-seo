/**
 * Rendimiento de CETES - México. Parámetros vigentes en 2027 (consultados el 01/01/2027).
 * - Valuación: Banxico, "Descripción técnica de los CETES": valor nominal $10, cupón cero,
 *   precio = VN / (1 + r × t / 360), redondeado a 7 decimales.
 *   https://www.banxico.org.mx/mercados/d/%7B0DE0044F-662D-09D2-C8B3-4F1A8E43655F%7D.pdf
 * - Retención ISR 2027: 0.68 % anual sobre el capital. Ley de Ingresos de la Federación 2027, art. 24:
 *   https://dof.gob.mx/nota_detalle_popup.php?codigo=5803757
 *   (arts. 54 y 135 de la Ley del ISR: retención sobre el capital, como pago provisional).
 * - Tasas de referencia: Banxico, subasta del 29/12/2026 (364 días: la del 22/12/2026):
 *   https://www.banxico.org.mx/tipcamb/llenarTasasInteresAction.do?idioma=sp
 * Supuesto de esta calculadora: la retención anual se prorratea por días naturales sobre 365.
 */
import { exigirRango, redondear } from './util';

export const VALOR_NOMINAL_CETE = 10;
export const RETENCION_ISR_CETES_2027 = 0.68;

export interface EntradaCetes {
  monto: number;
  /** Tasa de rendimiento anual en porcentaje (ej. 6.5 = 6.5 %). */
  tasa: number;
  dias: number;
  /** Reinvertir lo cobrado (neto de retención) en cada vencimiento, a la misma tasa. */
  reinvertir?: boolean;
  /** Cantidad total de inversiones consecutivas cuando `reinvertir` es true. */
  cantidadPlazos?: number;
}

function entero(valor: number, etiqueta: string, min: number, max: number): number {
  exigirRango(valor, etiqueta, min, max);
  if (!Number.isInteger(valor)) throw new RangeError(`${etiqueta}: debe ser un número entero.`);
  return valor;
}

export function precioCete(tasa: number, dias: number): number {
  const precio = VALOR_NOMINAL_CETE / (1 + (tasa / 100) * (dias / 360));
  return Math.round(precio * 1e7) / 1e7;
}

export function calcularCetes(e: EntradaCetes) {
  const monto = exigirRango(e.monto, 'Monto a invertir', 0);
  const tasa = exigirRango(e.tasa, 'Tasa anual', 0, 100);
  const dias = entero(e.dias, 'Plazo en días', 1, 728);
  const plazos = e.reinvertir ? entero(e.cantidadPlazos ?? 1, 'Cantidad de inversiones', 1, 120) : 1;
  const precio = precioCete(tasa, dias);

  let saldo = monto;
  let interesBruto = 0;
  let retencion = 0;
  let primera = { titulos: 0, invertido: 0, remanente: monto };
  for (let i = 0; i < plazos; i++) {
    // Solo se compran títulos completos; lo que sobra queda sin invertir.
    const titulos = Math.floor(saldo / precio + 1e-9);
    const invertido = redondear(titulos * precio);
    const interes = redondear(titulos * VALOR_NOMINAL_CETE - invertido);
    const isr = redondear(invertido * (RETENCION_ISR_CETES_2027 / 100) * (dias / 365));
    if (i === 0) primera = { titulos, invertido, remanente: redondear(saldo - invertido) };
    interesBruto = redondear(interesBruto + interes);
    retencion = redondear(retencion + isr);
    saldo = redondear(saldo + interes - isr);
  }

  const interesNeto = redondear(interesBruto - retencion);
  const diasTotales = dias * plazos;
  return {
    monto,
    precio,
    ...primera,
    plazos,
    diasTotales,
    interesBruto,
    retencion,
    interesNeto,
    montoFinal: saldo,
    /** Ganancia neta sobre el monto, anualizada de forma simple a 365 días. */
    rendimientoNetoAnual: monto > 0 ? (interesNeto / monto) * (365 / diasTotales) * 100 : 0,
  };
}
