/**
 * Indemnización por despido común, trabajador mensual de la actividad privada - Uruguay, ejercicio 2026.
 * Reglas verificadas el 31/12/2026.
 * Fuentes:
 * - Ley 10.489, art. 4 (una remuneración mensual total por año o fracción, máximo 6; notoria mala conducta):
 *   https://www.impo.com.uy/bases/leyes/10489-1944/4
 * - MTSS, despido régimen común (sin antigüedad mínima, tope de 6, sin descuento jubilatorio):
 *   https://www.gub.uy/ministerio-trabajo-seguridad-social/institucional/derecho-laboral-uruguayo/despido-regimen-comun
 * - MTSS, método de cálculo (alícuotas: aguinaldo sueldo/12; licencia sueldo/30 x 1,66 o 1,75):
 *   https://www.gub.uy/ministerio-trabajo-seguridad-social/politicas-y-gestion/derecho-reglamentacion-laboral/derecho-laboral-uruguayo/despido-regimen-comun/metodo-calculo
 * - MTSS, alícuotas (aguinaldo, licencia y salario vacacional integran la base):
 *   https://www.gub.uy/ministerio-trabajo-seguridad-social/politicas-y-gestion/derecho-reglamentacion-laboral/derecho-laboral-uruguayo/despido-regimen-comun/ali-cuotas-incidencias-despido
 * - DGI (no paga IRPF hasta el mínimo legal):
 *   https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/indemnizacion-despido-gravada-irpf
 *
 * Fuera de alcance: jornaleros, regímenes especiales y trabajadores con derecho a jubilación
 * (el art. 4 prevé para ellos un máximo de 3 mensualidades).
 */
import { calcularUruguay, type EntradaUruguay } from './uruguay-salario-liquido-irpf';
import { diasLicencia } from './uruguay-licencia-salario-vacacional';
import { exigirRango, redondear } from './util';

export const TOPE_MENSUALIDADES_DESPIDO_UY = 6;

export interface EntradaDespidoUruguay extends EntradaUruguay {
  /** Años completos de antigüedad. */
  anios: number;
  /** Meses y días trabajados además de los años completos. */
  meses?: number;
  dias?: number;
  /** La mayoría de la jurisprudencia lo computa; por defecto se incluye. */
  incluirSalarioVacacional?: boolean;
  notoriaMalaConducta?: boolean;
}

/** Una mensualidad por año o fracción, con tope de 6. */
export function mensualidadesDespido(anios: number, meses = 0, dias = 0): number {
  return Math.min(anios + (meses > 0 || dias > 0 ? 1 : 0), TOPE_MENSUALIDADES_DESPIDO_UY);
}

export function calcularDespidoUruguay(e: EntradaDespidoUruguay) {
  const sueldo = exigirRango(e.salarioNominal, 'Salario nominal mensual');
  const anios = Math.floor(exigirRango(e.anios, 'Años completos', 0, 60));
  const meses = Math.floor(exigirRango(e.meses ?? 0, 'Meses adicionales', 0, 11));
  const dias = Math.floor(exigirRango(e.dias ?? 0, 'Días adicionales', 0, 30));

  // El MTSS usa 1,66 (20 días) y 1,75 (21 días): días / 12 truncado a dos decimales.
  const diasDeLicencia = diasLicencia(anios, 12);
  const factorLicencia = Math.floor((diasDeLicencia * 100) / 12) / 100;

  const alicuotaAguinaldo = redondear(sueldo / 12);
  const alicuotaLicencia = redondear((sueldo * factorLicencia) / 30);
  const alicuotaVacacional = e.incluirSalarioVacacional ?? true
    ? redondear((calcularUruguay(e).liquido * factorLicencia) / 30)
    : 0;
  const mensualidad = redondear(sueldo + alicuotaAguinaldo + alicuotaLicencia + alicuotaVacacional);
  const mensualidades = e.notoriaMalaConducta ? 0 : mensualidadesDespido(anios, meses, dias);

  return {
    diasDeLicencia,
    alicuotaAguinaldo,
    alicuotaLicencia,
    alicuotaVacacional,
    mensualidad,
    mensualidades,
    indemnizacion: redondear(mensualidad * mensualidades),
  };
}
