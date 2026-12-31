/**
 * Precio de venta y margen neto para una tienda online.
 * P = (C + f) / ((1 - g) / (1 + v) - p)
 * VIGENCIA: parámetros verificados al 31/12/2026 (editables).
 * Fuentes de IVA: DGI Uruguay (T.O. 2023, Título 10) https://www.impo.com.uy/bases/todgi2023/101-2024/34_T10 ;
 * ARCA (Ley 23.349, art. 28) https://www.arca.gob.ar/ ; SAT, LIVA art. 1o https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf ;
 * DIAN (ET art. 468) https://www.dian.gov.co/ ; AEAT (Ley 37/1992) https://sede.agenciatributaria.gob.es/
 */
import { exigirRango, redondear } from './util';

export interface EntradaPrecioVenta {
  costoProducto: number;
  envio: number;
  empaque: number;
  /** IVA (%). */
  iva: number;
  /** Comisión sobre el precio con IVA (%). */
  comision: number;
  comisionFija: number;
  /** Margen neto deseado sobre la venta sin IVA (%). */
  margen: number;
  /** Unidades de moneda local por 1 USD. */
  tipoCambio: number;
}

export function calcularPrecioVenta(e: EntradaPrecioVenta) {
  const costo = exigirRango(e.costoProducto, 'Costo del producto');
  const envio = exigirRango(e.envio, 'Envío asumido');
  const empaque = exigirRango(e.empaque, 'Empaque');
  const v = exigirRango(e.iva, 'IVA (%)', 0, 100) / 100;
  const p = exigirRango(e.comision, 'Comisión (%)', 0, 100) / 100;
  const f = exigirRango(e.comisionFija, 'Comisión fija');
  const g = exigirRango(e.margen, 'Margen neto deseado (%)', 0, 100) / 100;
  const tc = exigirRango(e.tipoCambio, 'Tipo de cambio', 0.0001, 1e6);

  const c = costo + envio + empaque;
  const denominador = (1 - g) / (1 + v) - p;
  if (denominador <= 1e-12) {
    throw new RangeError('Con ese margen, IVA y comisión no existe un precio posible. Bajá el margen o la comisión.');
  }
  const precio = (c + f) / denominador;
  const venta = precio / (1 + v);
  const comisionTotal = p * precio + f;
  const ganancia = venta - c - comisionTotal;
  return {
    precio: redondear(precio),
    precioUsd: redondear(precio / tc),
    ventaSinIva: redondear(venta),
    iva: redondear(precio - venta),
    comisionTotal: redondear(comisionTotal),
    costosTotales: redondear(c + comisionTotal),
    ganancia: redondear(ganancia),
    gananciaUsd: redondear(ganancia / tc),
    margenNeto: venta > 0 ? redondear((ganancia / venta) * 100) : 0,
    /** (venta sin IVA − costos propios) / costos propios; `null` si los costos son cero. */
    markup: c > 0 ? redondear(((venta - c) / c) * 100) : null,
  };
}
