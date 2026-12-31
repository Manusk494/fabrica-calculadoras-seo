/**
 * Costo del envío gratis: ticket mínimo o suba de precio.
 * mu = 1 / (1 + v) - s - p; ticket mínimo = T + S·(1 / (1 + v) - p) / mu.
 * VIGENCIA: parámetros verificados al 31/12/2026 (editables).
 * Fuentes: DGI https://www.impo.com.uy/bases/todgi2023/101-2024/34_T10 ; AEAT https://sede.agenciatributaria.gob.es/ ;
 * Tiendanube https://ayuda.tiendanube.com/es_AR/123484-costos-por-transaccion/que-son-los-costos-por-transaccion-de-tiendanube
 */
import { exigirRango, redondear } from './util';

export interface EntradaEnvioGratis {
  /** Ticket promedio de productos, con IVA. */
  ticket: number;
  envioCliente: number;
  costoEnvio: number;
  /** Costo de mercadería como % del ticket. */
  mercaderia: number;
  iva: number;
  comision: number;
  comisionFija: number;
  tipoCambio: number;
}

export function calcularEnvioGratis(e: EntradaEnvioGratis) {
  const t = exigirRango(e.ticket, 'Ticket promedio', 0.01);
  const s = exigirRango(e.envioCliente, 'Envío que paga el cliente');
  const costoEnvio = exigirRango(e.costoEnvio, 'Costo real del envío');
  const merc = exigirRango(e.mercaderia, 'Mercadería (% del ticket)', 0, 100) / 100;
  const v = exigirRango(e.iva, 'IVA (%)', 0, 100) / 100;
  const p = exigirRango(e.comision, 'Comisión (%)', 0, 100) / 100;
  const f = exigirRango(e.comisionFija, 'Comisión fija');
  const tc = exigirRango(e.tipoCambio, 'Tipo de cambio', 0.0001, 1e6);

  const mu = 1 / (1 + v) - merc - p;
  if (mu <= 1e-12) {
    throw new RangeError('Cada venta adicional no deja margen: con esa mercadería, IVA y comisión no hay ticket mínimo posible.');
  }
  const minimo = Math.ceil((t + (s * (1 / (1 + v) - p)) / mu) * 100 - 1e-9) / 100;
  const ganancia = (cobrado: number, productos: number) =>
    cobrado / (1 + v) - merc * productos - costoEnvio - p * cobrado - f;
  const antes = ganancia(t + s, t);
  const despues = ganancia(minimo, minimo);
  return {
    ticketMinimo: minimo,
    ticketMinimoUsd: redondear(minimo / tc),
    aumentoTicket: redondear(minimo - t),
    aumentoTicketPorcentaje: redondear(((minimo - t) / t) * 100),
    precioAlternativo: redondear(t + s),
    subaPrecioPorcentaje: redondear((s / t) * 100),
    gananciaAntes: redondear(antes),
    gananciaDespues: redondear(despues),
    gananciaDespuesUsd: redondear(despues / tc),
  };
}
