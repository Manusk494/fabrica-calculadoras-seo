/**
 * Importe a cobrar para recibir un neto en una pasarela de pago.
 * X = (N + f·(1 + t)) / (1 - p·(1 + t) - r), redondeado hacia arriba a centavos.
 * VIGENCIA: referencia verificada al 31/12/2026 (editable).
 * Fuentes: Stripe, 2,9 % + USD 0,30 con tarjetas domésticas de EE. UU. https://stripe.com/pricing ;
 * Mercado Pago https://www.mercadopago.com.uy/ayuda/cargos-comisiones-cobros-online-qr-tarjeta-prepaga_26442 ;
 * PayPal https://www.paypal.com/
 */
import { exigirRango, redondear } from './util';

export interface EntradaCobroNeto {
  neto: number;
  comision: number;
  comisionFija: number;
  /** Impuesto sobre la comisión (%). */
  impuestoComision: number;
  /** Retención sobre el cobro (%). */
  retencion: number;
  tipoCambio: number;
}

export function calcularCobroParaNeto(e: EntradaCobroNeto) {
  const n = exigirRango(e.neto, 'Neto deseado', 0, 1e11);
  const p = exigirRango(e.comision, 'Comisión (%)', 0, 100) / 100;
  const f = exigirRango(e.comisionFija, 'Comisión fija');
  const t = exigirRango(e.impuestoComision, 'Impuesto sobre la comisión (%)', 0, 100) / 100;
  const r = exigirRango(e.retencion, 'Retención (%)', 0, 100) / 100;
  const tc = exigirRango(e.tipoCambio, 'Tipo de cambio', 0.0001, 1e6);

  const denom = 1 - p * (1 + t) - r;
  if (denom <= 1e-12) {
    throw new RangeError('Los descuentos suman el 100 % o más del cobro: no hay importe que deje ese neto.');
  }
  const cobrar = (Math.ceil(((n + f * (1 + t)) / denom) * 100 - 1e-9) || 0) / 100;
  const comision = p * cobrar + f;
  const impuesto = t * comision;
  const retencion = r * cobrar;
  const recibido = cobrar - comision - impuesto - retencion;
  const costo = cobrar - recibido;
  return {
    cobrar,
    cobrarUsd: redondear(cobrar / tc),
    netoRecibido: redondear(recibido),
    netoRecibidoUsd: redondear(recibido / tc),
    comision: redondear(comision),
    impuesto: redondear(impuesto),
    retencion: redondear(retencion),
    costoTotal: redondear(costo),
    porcentajeEfectivo: cobrar > 0 ? redondear((costo / cobrar) * 100) : 0,
  };
}
