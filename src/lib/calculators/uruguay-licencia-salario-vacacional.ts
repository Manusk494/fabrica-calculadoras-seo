/**
 * Licencia anual y salario vacacional (actividad privada, trabajador mensual) - Uruguay, ejercicio 2026.
 * Parámetros verificados el 29/12/2026.
 * Fuentes:
 * - Ley 12.590, arts. 1, 2 y 10 (20 días, antigüedad y jornal de 1/30):
 *   https://www.impo.com.uy/bases/leyes/12590-1958
 * - MTSS, preguntas frecuentes (1,66 días por mes; sueldo con descuentos / 30 x días):
 *   https://www.gub.uy/ministerio-trabajo-seguridad-social/institucional/preguntas-frecuentes/materia-laboral
 * - MTSS, régimen de licencia (día extra al 5.º año, 8.º, 12.º...):
 *   https://www.gub.uy/ministerio-trabajo-seguridad-social/institucional/derecho-laboral-uruguayo/regimen-licencia
 * - Decreto 615/989 (salario vacacional: 100 % del jornal líquido):
 *   https://www.impo.com.uy/bases/decretos/615-1989
 * - Decreto 148/007, art. 55 bis (IRPF del salario vacacional: tasa marginal máxima, o cero):
 *   https://www.impo.com.uy/bases/decretos/148-2007/55_BIS
 * - BPS, Comunicado 21/2026 (ajuste anual: escala sin el incremento del 6 %):
 *   https://www.bps.gub.uy/bps/file/24904/1/2026---comunicado-21---ajuste-anual-irpf-2026-trabajadores-dependientes.pdf
 */
import { BPC_2026, calcularUruguay, type EntradaUruguay } from './uruguay-salario-liquido-irpf';
import { exigirRango, impuestoProgresivo, redondear, type Tramo } from './util';

const escala: Tramo[] = (
  [[7, 0], [10, 0.10], [15, 0.15], [30, 0.24], [50, 0.25], [75, 0.27], [115, 0.31], [Infinity, 0.36]] as const
).map(([bpc, tasa]) => ({ hasta: bpc * BPC_2026, tasa }));

/** 20 días (1,66 por mes si no se completó el año) más antigüedad: 1 al 5.º año, 2 al 8.º, 3 al 12.º... */
export function diasLicencia(aniosAntiguedad: number, mesesTrabajados: number): number {
  const base = mesesTrabajados >= 12 ? 20 : redondear(mesesTrabajados * 1.66);
  const extra = aniosAntiguedad >= 5 ? Math.floor(aniosAntiguedad / 4) : 0;
  return redondear(base + extra);
}

export interface EntradaVacacional extends EntradaUruguay {
  /** Años de antigüedad cumplidos en el año que generó la licencia. */
  aniosAntiguedad?: number;
  /** Meses trabajados en el año que generó la licencia. */
  mesesTrabajados?: number;
  /** Días que se toman ahora; 0 = todos los que corresponden. */
  diasATomar?: number;
}

export function calcularLicenciaUruguay(e: EntradaVacacional) {
  const anios = Math.floor(exigirRango(e.aniosAntiguedad ?? 0, 'Años de antigüedad', 0, 60));
  const meses = exigirRango(e.mesesTrabajados ?? 12, 'Meses trabajados', 0, 12);
  const diasCorresponden = diasLicencia(anios, meses);
  const pedidos = exigirRango(e.diasATomar ?? 0, 'Días a tomar', 0, diasCorresponden);
  const dias = pedidos || diasCorresponden;

  const sueldo = calcularUruguay(e);
  const { nominal } = sueldo;
  const pagoLicencia = redondear((nominal * dias) / 30);
  const salarioVacacional = redondear((sueldo.liquido * dias) / 30);

  // IRPF anual llevado a un mes: sin el 6 % y con los aportes del aguinaldo entre las deducciones.
  const aportes = sueldo.jubilatorio + sueldo.fonasa + sueldo.frl;
  const deducciones = sueldo.deducciones + aportes / 12;
  const impuesto = impuestoProgresivo(nominal, escala) - deducciones * sueldo.tasaDeduccion;
  const tasaIrpf = impuesto > 0 ? escala.find((t) => nominal <= t.hasta)!.tasa : 0;
  const irpfVacacional = redondear(salarioVacacional * tasaIrpf);

  return {
    diasCorresponden,
    dias,
    jornalNominal: redondear(nominal / 30),
    jornalLiquido: redondear(sueldo.liquido / 30),
    pagoLicencia,
    salarioVacacional,
    tasaIrpf,
    irpfVacacional,
    vacacionalDespuesIrpf: redondear(salarioVacacional - irpfVacacional),
  };
}
