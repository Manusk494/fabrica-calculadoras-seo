/**
 * Comparador de costos: tienda propia vs. marketplace.
 * MC = P / (1 + v) - C - envío - publicidad - (p·P + f); ganancia = Q·MC - fijo.
 * VIGENCIA: valores de ejemplo verificados al 31/12/2026 (editables; varían por país, plan y plazo).
 * Fuentes: Shopify https://www.shopify.com/pricing ;
 * Mercado Libre https://www.mercadolibre.com.mx/ayuda/Costos-para-vender-productos_870 ;
 * Tiendanube https://ayuda.tiendanube.com/es_AR/123484-costos-por-transaccion/que-son-los-costos-por-transaccion-de-tiendanube
 */
import { exigirRango, redondear } from './util';

export interface CanalVenta {
  precio: number;
  comision: number;
  comisionFija: number;
  envio: number;
  publicidad: number;
  costoFijo: number;
}

export interface EntradaCanales {
  pedidos: number;
  costoProducto: number;
  iva: number;
  marketplace: CanalVenta;
  propia: CanalVenta;
  tipoCambio: number;
}

export type Canal = 'marketplace' | 'propia';

export function compararCanales(e: EntradaCanales) {
  const q = exigirRango(e.pedidos, 'Pedidos mensuales', 0, 1e9);
  const costo = exigirRango(e.costoProducto, 'Costo del producto');
  const v = exigirRango(e.iva, 'IVA (%)', 0, 100) / 100;
  const tc = exigirRango(e.tipoCambio, 'Tipo de cambio', 0.0001, 1e6);

  const evaluar = (c: CanalVenta, nombre: string) => {
    const precio = exigirRango(c.precio, `${nombre}: precio`);
    const p = exigirRango(c.comision, `${nombre}: comisión (%)`, 0, 100) / 100;
    const f = exigirRango(c.comisionFija, `${nombre}: comisión fija`);
    const envio = exigirRango(c.envio, `${nombre}: envío`);
    const publicidad = exigirRango(c.publicidad, `${nombre}: publicidad`);
    const fijo = exigirRango(c.costoFijo, `${nombre}: costo fijo`);
    const mc = precio / (1 + v) - costo - envio - publicidad - (p * precio + f);
    return { mc, fijo, ganancia: q * mc - fijo };
  };
  const m = evaluar(e.marketplace, 'Marketplace');
  const t = evaluar(e.propia, 'Tienda propia');

  const dif = t.ganancia - m.ganancia;
  const mejor: Canal | null = Math.abs(dif) < 0.005 ? null : dif > 0 ? 'propia' : 'marketplace';
  const deltaMc = t.mc - m.mc;
  const q0 = Math.abs(deltaMc) > 1e-9 ? (t.fijo - m.fijo) / deltaMc : null;
  const cruce = q0 !== null && q0 > 1e-9 ? q0 : null;
  /** Sin cruce: canal que gana con cualquier volumen (`null` si son equivalentes). */
  let domina: Canal | null = null;
  if (cruce === null) {
    if (Math.abs(deltaMc) > 1e-9) domina = deltaMc > 0 ? 'propia' : 'marketplace';
    else if (Math.abs(t.fijo - m.fijo) > 1e-9) domina = t.fijo < m.fijo ? 'propia' : 'marketplace';
  }
  const gananciaMejor = Math.max(m.ganancia, t.ganancia);
  return {
    mejor,
    gananciaMejor: redondear(gananciaMejor),
    gananciaMejorUsd: redondear(gananciaMejor / tc),
    gananciaMarketplace: redondear(m.ganancia),
    gananciaMarketplaceUsd: redondear(m.ganancia / tc),
    gananciaPropia: redondear(t.ganancia),
    gananciaPropiaUsd: redondear(t.ganancia / tc),
    diferencia: redondear(Math.abs(dif)),
    contribucionMarketplace: redondear(m.mc),
    contribucionPropia: redondear(t.mc),
    pedidosCruce: cruce === null ? null : redondear(cruce),
    /** Canal que conviene por encima del volumen de cruce. */
    mejorSobreCruce: cruce === null ? null : ((deltaMc > 0 ? 'propia' : 'marketplace') as Canal),
    domina,
  };
}
