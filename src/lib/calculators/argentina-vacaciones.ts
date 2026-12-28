/**
 * Vacaciones y plus vacacional - Argentina, vacaciones correspondientes a 2026.
 * Importes brutos, para sueldo mensual fijo.
 * Fuentes (consultadas el 28/12/2026):
 * - Ley 20.744 (LCT), arts. 150 (plazos), 151 (requisito de la mitad de los días hábiles),
 *   153 (un día cada 20 trabajados) y 155 inc. a (sueldo mensual dividido 25):
 *   https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm
 * - Ley 27.802, art. 41 (B.O. 6/3/2026), sustituye el art. 154 (época de goce):
 *   https://www.argentina.gob.ar/normativa/nacional/norma-423680/texto
 */
import { exigirRango, redondear } from './util';

/** Art. 155 inc. a: divisor del sueldo para el día de vacaciones. */
export const DIVISOR_VACACIONES = 25;
/** Divisor del día de sueldo normal, para aislar el plus. */
export const DIVISOR_MES = 30;
/** Art. 153: días trabajados por cada día de vacaciones proporcionales. */
export const DIAS_POR_DIA_PROPORCIONAL = 20;
/** Art. 150: días corridos según antigüedad al 31 de diciembre. */
export const DIAS_POR_ANTIGUEDAD = [14, 21, 28, 35] as const;

export interface EntradaVacacionesArgentina {
  /** Sueldo bruto mensual vigente al tomar las vacaciones. */
  sueldoMensual: number;
  /** Plazo del art. 150 según antigüedad. */
  diasSegunAntiguedad: number;
  /** Trabajó al menos la mitad de los días hábiles del año (art. 151). */
  cumpleMinimo: boolean;
  /** Días de trabajo efectivo; solo se usa si no cumple el mínimo. */
  diasTrabajados: number;
}

export function calcularVacacionesArgentina(e: EntradaVacacionesArgentina) {
  const sueldo = exigirRango(e.sueldoMensual, 'Sueldo mensual');
  if (!(DIAS_POR_ANTIGUEDAD as readonly number[]).includes(e.diasSegunAntiguedad)) {
    throw new RangeError('Antigüedad: elegí uno de los tramos disponibles.');
  }
  const dias = e.cumpleMinimo
    ? e.diasSegunAntiguedad
    : Math.floor(exigirRango(e.diasTrabajados, 'Días trabajados', 0, 183) / DIAS_POR_DIA_PROPORCIONAL);

  const pagoVacaciones = redondear((sueldo * dias) / DIVISOR_VACACIONES);
  const sueldoMismosDias = redondear((sueldo * dias) / DIVISOR_MES);

  return {
    dias,
    valorDia: redondear(sueldo / DIVISOR_VACACIONES),
    pagoVacaciones,
    sueldoMismosDias,
    plusVacacional: redondear(pagoVacaciones - sueldoMismosDias),
  };
}
