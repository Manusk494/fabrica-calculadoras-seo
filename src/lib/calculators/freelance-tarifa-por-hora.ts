/**
 * Tarifa por hora freelance a partir del ingreso neto deseado.
 * VIGENCIA de los valores de ejemplo: verificados el 31/12/2026. Son editables.
 * Fuentes oficiales:
 * - Seguridad Social (España), cuota de autónomos: https://www.seg-social.es/
 *   Base mínima del tramo general 1: 950,98 €; 31,5 % en 2026 (299,56 €) y 31,6 % en 2027 (300,51 €).
 * - AEAT (IRPF): https://sede.agenciatributaria.gob.es/
 */
import { exigirRango, redondear } from './util';

export const HORAS_POR_DIA = 8;

export interface EntradaTarifa {
  netoMensual: number;
  gastos: number;
  aportes: number;
  /** Impuesto efectivo sobre el beneficio (%). */
  impuesto: number;
  horasMes: number;
  mesesAnio: number;
  /** Dólares por cada unidad de la moneda de los importes. */
  cambioUsd: number;
}

export function calcularTarifa(e: EntradaTarifa) {
  const neto = exigirRango(e.netoMensual, 'Ingreso neto deseado');
  const gastos = exigirRango(e.gastos, 'Gastos fijos');
  const aportes = exigirRango(e.aportes, 'Aportes');
  const impuesto = exigirRango(e.impuesto, 'Impuesto efectivo (%)', 0, 99) / 100;
  const horasMes = exigirRango(e.horasMes, 'Horas facturables por mes', 1, 744);
  const mesesAnio = exigirRango(e.mesesAnio, 'Meses facturables por año', 1, 12);
  const cambioUsd = exigirRango(e.cambioUsd, 'Tipo de cambio a USD', 1e-9, 1e6);

  const anual = 12 * (neto / (1 - impuesto) + gastos + aportes);
  const hora = anual / (horasMes * mesesAnio);
  return {
    facturacionAnual: redondear(anual),
    facturacionMensual: redondear(anual / 12),
    facturacionMesFacturable: redondear(anual / mesesAnio),
    tarifaHora: redondear(hora),
    tarifaDiaria: redondear(hora * HORAS_POR_DIA),
    horasAnuales: redondear(horasMes * mesesAnio),
    tarifaHoraUsd: redondear(hora * cambioUsd),
    facturacionMensualUsd: redondear((anual / 12) * cambioUsd),
  };
}
