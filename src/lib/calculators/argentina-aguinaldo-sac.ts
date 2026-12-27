/**
 * Aguinaldo (SAC) - Argentina, segunda cuota de 2026 (semestre julio-diciembre).
 * Fuentes (consultadas el 27/12/2026):
 * - Ley 20.744 (LCT), arts. 121 a 123 (art. 122 según Ley 27.073):
 *   https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm
 * - Ley 23.041 y Decreto 1078/84 (50 % de la mayor remuneración, proporcional al tiempo trabajado):
 *   https://servicios.infoleg.gob.ar/infolegInternet/anexos/105000-109999/105143/norma.htm
 * - Ley 24.241, art. 9, reglamentado por Decreto 433/94 (tope del SAC: 50 % del tope mensual):
 *   https://servicios.infoleg.gob.ar/infolegInternet/anexos/10000-14999/10844/texact.htm
 * - ARCA, Guía 31 LSD (tope del SAC proporcional: tope mensual / 360 x días):
 *   https://www.afip.gob.ar/librodesueldosdigital/documentos/nuevos/g31-topes-lsd.pdf
 * - Base imponible máxima de diciembre 2026, Res. ANSES 327/2026 (ver argentina-sueldo-neto.ts).
 */
import { BASE_MAXIMA_APORTES, TASA_INSSJP, TASA_JUBILACION, TASA_OBRA_SOCIAL } from './argentina-sueldo-neto';
import { exigirRango, redondear } from './util';

/** Días corridos del 1 de julio al 31 de diciembre. */
export const DIAS_SEGUNDO_SEMESTRE = 184;

export interface EntradaAguinaldoArgentina {
  /** Mayor remuneración mensual bruta devengada en el semestre. */
  mejorSueldo: number;
  /** Días corridos con vínculo laboral en el semestre. */
  diasTrabajados: number;
}

export function calcularAguinaldoArgentina(e: EntradaAguinaldoArgentina) {
  const mejorSueldo = exigirRango(e.mejorSueldo, 'Mejor sueldo del semestre');
  const dias = Math.floor(exigirRango(e.diasTrabajados, 'Días trabajados', 0, DIAS_SEGUNDO_SEMESTRE));

  const bruto = redondear((mejorSueldo / 2) * (dias / DIAS_SEGUNDO_SEMESTRE));
  // Semestre completo: medio tope. Proporcional: tope / 360 x días, sin superar el medio tope.
  const tope = dias === DIAS_SEGUNDO_SEMESTRE
    ? BASE_MAXIMA_APORTES / 2
    : Math.min(BASE_MAXIMA_APORTES / 2, (BASE_MAXIMA_APORTES * dias) / 360);
  const base = Math.min(bruto, tope);
  const jubilacion = redondear(base * TASA_JUBILACION);
  const inssjp = redondear(base * TASA_INSSJP);
  const obraSocial = redondear(base * TASA_OBRA_SOCIAL);
  const totalDescuentos = redondear(jubilacion + inssjp + obraSocial);

  return {
    bruto,
    baseAportes: redondear(base),
    topeAplicado: bruto > tope,
    jubilacion,
    inssjp,
    obraSocial,
    totalDescuentos,
    neto: redondear(bruto - totalDescuentos),
  };
}
