/**
 * Aguinaldo (sueldo anual complementario) líquido - Uruguay, pagos del ejercicio 2026.
 * Parámetros verificados el 25/12/2026.
 * Fuentes:
 * - Ley 12.840 (doceava parte de los salarios en dinero), resumen del MTSS:
 *   https://www.gub.uy/ministerio-trabajo-seguridad-social/politicas-y-gestion/derecho-reglamentacion-laboral/derecho-laboral-uruguayo/sueldo-anual-complementario-aguinaldo
 * - Decreto 113/026 (pago en junio y antes del 20 de diciembre de 2026):
 *   https://www.impo.com.uy/bases/decretos/113-2026/1
 * - BPS, Manual de materia gravada (ed. diciembre 2024): aguinaldo, FRL 0,1 % y FONASA:
 *   https://www.bps.gub.uy/bps/file/11618/6/manual-de-materia-gravada.pdf
 * - Decreto 440/997, arts. 1 y 2 (el aguinaldo se topea aparte; cada mitad se multiplica por dos):
 *   https://www.impo.com.uy/bases/decretos/440-1997
 * - BPS, valores actuales 2026 (tope del art. 7 Ley 16.713: $ 288.836; BPC $ 6.864):
 *   https://www.bps.gub.uy/5478/valores-actuales.html
 * - BPS, tasas FONASA (el umbral de 2,5 BPC excluye el aguinaldo):
 *   https://www.bps.gub.uy/10314/tasas-fonasa.html
 * - Decreto 148/007, arts. 55 bis, 63 y 64 (IRPF: fuera de la retención mensual, ajuste anual):
 *   https://www.impo.com.uy/bases/decretos/148-2007
 */
import { TOPE_JUBILATORIO_2026, tasaFonasa } from './uruguay-salario-liquido-irpf';
import { exigirRango, redondear } from './util';

/** Cada medio aguinaldo se compara con la mitad del tope mensual (Decreto 440/997). */
export const TOPE_MEDIO_AGUINALDO_2026 = TOPE_JUBILATORIO_2026 / 2;

/** Medio aguinaldo nominal: doceava parte de lo cobrado en el semestre. */
export function aguinaldoNominal(totalSemestre: number): number {
  return redondear(totalSemestre / 12);
}

export interface EntradaAguinaldoUruguay {
  /** Sueldos y demás partidas salariales en dinero del semestre (sin aguinaldo). */
  totalSemestre: number;
  /** Remuneración nominal del mes de cobro, sin aguinaldo: define la tasa FONASA. */
  salarioMensual: number;
  hijos?: number;
  /** Cónyuge o concubino a cargo (sin cobertura SNIS propia). */
  conyugeACargo?: boolean;
}

/** No descuenta IRPF: se liquida en el ajuste anual. */
export function calcularAguinaldoUruguay(e: EntradaAguinaldoUruguay) {
  const total = exigirRango(e.totalSemestre, 'Total cobrado en el semestre');
  const salario = exigirRango(e.salarioMensual, 'Salario nominal mensual');
  const hijos = Math.floor(exigirRango(e.hijos ?? 0, 'Hijos', 0, 20));

  const nominal = aguinaldoNominal(total);
  const jubilatorio = redondear(Math.min(nominal, TOPE_MEDIO_AGUINALDO_2026) * 0.15);
  const fonasaTasa = tasaFonasa(salario, hijos, e.conyugeACargo ?? false);
  const fonasa = redondear(nominal * fonasaTasa);
  const frl = redondear(nominal * 0.001);
  const totalDescuentos = redondear(jubilatorio + fonasa + frl);
  return {
    nominal, jubilatorio, fonasa, fonasaTasa, frl, totalDescuentos,
    liquido: redondear(nominal - totalDescuentos),
  };
}
