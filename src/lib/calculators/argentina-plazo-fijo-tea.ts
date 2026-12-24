/**
 * Plazo fijo tradicional en pesos - Argentina.
 * Fuente: BCRA, texto ordenado "Depósitos e inversiones a plazo" (plazo mínimo 30 días, punto 1.12.1.1),
 * versión con Com. "A" 8479, consultada en 2026: https://www.bcra.gob.ar/archivos/Pdfs/texord/t-depinv.pdf
 * La TNA la fija cada banco: no hay un valor por defecto oficial.
 */
import { exigirRango, redondear } from './util';

export interface EntradaPlazoFijo {
  capital: number;
  /** Tasa Nominal Anual en porcentaje (ej. 30 = 30 %). */
  tna: number;
  dias: number;
  /** Reinvertir capital + interés en cada vencimiento. */
  renovar?: boolean;
  /** Cantidad total de colocaciones consecutivas cuando `renovar` es true. */
  cantidadPlazos?: number;
}

export function calcularPlazoFijo(e: EntradaPlazoFijo) {
  const capital = exigirRango(e.capital, 'Capital', 0);
  const tna = exigirRango(e.tna, 'TNA', 0, 1000) / 100;
  const dias = exigirRango(e.dias, 'Plazo en días', 30, 3650);
  if (!Number.isInteger(dias)) throw new RangeError('Plazo en días: debe ser un número entero.');
  const plazos = e.renovar ? Math.floor(exigirRango(e.cantidadPlazos ?? 1, 'Cantidad de plazos', 1, 120)) : 1;

  const tasaPeriodo = tna * (dias / 365);
  const montoFinal = redondear(capital * (1 + tasaPeriodo) ** plazos);
  return {
    capital,
    plazos,
    diasTotales: dias * plazos,
    interes: redondear(montoFinal - capital),
    montoFinal,
    rendimientoEfectivo: ((1 + tasaPeriodo) ** plazos - 1) * 100,
    tea: ((1 + tasaPeriodo) ** (365 / dias) - 1) * 100,
    tem: ((1 + tasaPeriodo) ** (30 / dias) - 1) * 100,
  };
}
