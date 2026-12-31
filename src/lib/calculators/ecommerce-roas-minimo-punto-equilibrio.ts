/**
 * Punto de equilibrio y ROAS mínimo para anuncios (Meta Ads / Google Ads).
 * MC = P / (1 + v) - Cv - (p·P + f); CPA máximo = MC / a; ROAS mínimo = P / CPA máximo.
 * VIGENCIA: parámetros verificados al 31/12/2026 (editables).
 * Fuentes: DGI https://www.impo.com.uy/bases/todgi2023/101-2024/34_T10 ; ARCA https://www.arca.gob.ar/ ;
 * comisiones de referencia: Stripe https://stripe.com/pricing
 */
import { exigirRango, redondear } from './util';

export interface EntradaRoas {
  /** Precio de venta por pedido, con IVA. */
  precio: number;
  /** Costo variable por pedido, sin IVA recuperable. */
  costoVariable: number;
  iva: number;
  comision: number;
  comisionFija: number;
  /** Recargo o impuesto no recuperable sobre los anuncios (%). */
  recargoAds: number;
  cpa: number;
  costosFijos: number;
  tipoCambio: number;
}

export function calcularRoas(e: EntradaRoas) {
  const precio = exigirRango(e.precio, 'Precio de venta', 0.01);
  const cv = exigirRango(e.costoVariable, 'Costo variable');
  const v = exigirRango(e.iva, 'IVA (%)', 0, 100) / 100;
  const p = exigirRango(e.comision, 'Comisión (%)', 0, 100) / 100;
  const f = exigirRango(e.comisionFija, 'Comisión fija');
  const a = 1 + exigirRango(e.recargoAds, 'Recargo sobre anuncios (%)', 0, 500) / 100;
  const cpa = exigirRango(e.cpa, 'CPA previsto');
  const fijos = exigirRango(e.costosFijos, 'Costos fijos mensuales');
  const tc = exigirRango(e.tipoCambio, 'Tipo de cambio', 0.0001, 1e6);

  const venta = precio / (1 + v);
  const mc = venta - cv - (p * precio + f);
  if (mc <= 1e-9) {
    throw new RangeError('El pedido no deja margen de contribución antes de publicidad: revisá precio y costos.');
  }
  const cpaMaximo = mc / a;
  const trasAds = mc - cpa * a;
  const pedidos = trasAds > 1e-9 ? Math.ceil(fijos / trasAds - 1e-9) || 0 : null;
  const facturacion = pedidos === null ? null : pedidos * precio;
  return {
    roasMinimo: redondear(precio / cpaMaximo),
    roasMinimoSinIva: redondear(venta / cpaMaximo),
    cpaMaximo: redondear(cpaMaximo),
    cpaMaximoUsd: redondear(cpaMaximo / tc),
    margenContribucion: redondear(mc),
    margenContribucionUsd: redondear(mc / tc),
    /** `null` si con el CPA previsto no se pueden cubrir los costos fijos. */
    pedidosEquilibrio: pedidos,
    facturacionEquilibrio: facturacion === null ? null : redondear(facturacion),
    facturacionEquilibrioUsd: facturacion === null ? null : redondear(facturacion / tc),
  };
}
