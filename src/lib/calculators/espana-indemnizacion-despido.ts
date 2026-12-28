/**
 * Indemnización por despido - España. Parámetros vigentes en 2026 (consultados el 28/12/2026).
 * Importe bruto, relación laboral común.
 * Fuentes:
 * - Estatuto de los Trabajadores (RDL 2/2015), arts. 53.1, 53.4, 56.1 y DT 11.ª (texto consolidado a 25/11/2026;
 *   el RDL 39/2026 no modificó estas cuantías): https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430
 * - Ley 35/2006 del IRPF, art. 7.e (exención hasta 180.000 €): https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764
 * - CGPJ, guía de cálculo de indemnizaciones v0.6, julio 2026 (salario diario = anual / 365; mes incompleto
 *   cuenta entero; los periodos anterior y posterior al 12/02/2012 se computan por separado; topes a 30 días
 *   por mensualidad, STS 651/2026):
 *   https://www.poderjudicial.es/stfls/CGPJ/UTILIDADES/Guia_pr%C3%A1ctica_legal_y_jurisprudencial_calculo_indemnizaciones_v06_actualizada_a_julio_2026.pdf
 */
import { exigirRango, redondear } from './util';

export const CAUSAS_DESPIDO = { objetivo: 1, improcedente: 2, disciplinarioProcedente: 3 } as const;
export type CausaDespido = (typeof CAUSAS_DESPIDO)[keyof typeof CAUSAS_DESPIDO];

/** Días de salario por mes de servicio: días anuales / 12. */
const DIAS_POR_MES = { objetivo: 20 / 12, improcedenteAntes2012: 45 / 12, improcedente: 33 / 12 } as const;
/** Topes en días: 12, 24 y 42 mensualidades de 30 días. */
export const TOPE_DIAS = { objetivo: 360, improcedente: 720, transitorio: 1260 } as const;
export const LIMITE_EXENCION_IRPF = 180000;
export const DIAS_PREAVISO_OBJETIVO = 15;

export interface Fecha { anio: number; mes: number; dia: number }

const REFORMA: Fecha = { anio: 2012, mes: 2, dia: 12 };

function aUtc(f: Fecha, etiqueta: string): number {
  const t = Date.UTC(f.anio, f.mes - 1, f.dia);
  const d = new Date(t);
  const valida = f.anio >= 1950 && f.anio <= 2100
    && d.getUTCFullYear() === f.anio && d.getUTCMonth() === f.mes - 1 && d.getUTCDate() === f.dia;
  if (!valida) throw new RangeError(`${etiqueta}: la fecha no es válida.`);
  return t;
}

/** Meses de servicio entre dos fechas, ambas incluidas. Un mes incompleto cuenta entero. */
export function mesesServicio(desde: Fecha, hasta: Fecha): number {
  const inicio = aUtc(desde, 'Fecha inicial');
  const ultimo = aUtc(hasta, 'Fecha final');
  if (ultimo < inicio) return 0;
  const fin = new Date(ultimo + 86_400_000);
  const meses = (fin.getUTCFullYear() - desde.anio) * 12 + (fin.getUTCMonth() + 1 - desde.mes);
  return meses + (fin.getUTCDate() > desde.dia ? 1 : 0);
}

export interface EntradaDespido {
  brutoAnual: number;
  causa: CausaDespido;
  alta: Fecha;
  cese: Fecha;
  /** Días de preaviso no concedidos en un despido objetivo (0 a 15). */
  diasPreavisoIncumplido?: number;
}

export function calcularIndemnizacionDespido(e: EntradaDespido) {
  const bruto = exigirRango(e.brutoAnual, 'Salario bruto anual');
  if (!Object.values(CAUSAS_DESPIDO).includes(e.causa)) throw new RangeError('Tipo de despido no válido.');
  const alta = aUtc(e.alta, 'Fecha de alta');
  const cese = aUtc(e.cese, 'Fecha de despido');
  const reforma = aUtc(REFORMA, 'Reforma');
  if (cese < alta) throw new RangeError('La fecha de despido no puede ser anterior a la de alta.');
  if (cese < reforma) throw new RangeError('Solo se calculan despidos desde el 12/02/2012.');
  const preaviso = Math.floor(exigirRango(e.diasPreavisoIncumplido ?? 0, 'Días de preaviso no concedidos', 0, DIAS_PREAVISO_OBJETIVO));

  const salarioDiario = bruto / 365;
  let mesesAntes2012 = 0;
  let mesesDesde2012 = 0;
  let dias = 0;
  let topeDias = 0;

  if (e.causa === CAUSAS_DESPIDO.improcedente) {
    // Doble cómputo (DT 11.ª): cada periodo se prorratea por separado.
    if (alta < reforma) mesesAntes2012 = mesesServicio(e.alta, { anio: 2012, mes: 2, dia: 11 });
    mesesDesde2012 = mesesServicio(alta < reforma ? REFORMA : e.alta, e.cese);
    const previos = mesesAntes2012 * DIAS_POR_MES.improcedenteAntes2012;
    topeDias = Math.min(Math.max(TOPE_DIAS.improcedente, previos), TOPE_DIAS.transitorio);
    dias = Math.min(previos + mesesDesde2012 * DIAS_POR_MES.improcedente, topeDias);
  } else if (e.causa === CAUSAS_DESPIDO.objetivo) {
    topeDias = TOPE_DIAS.objetivo;
    dias = Math.min(mesesServicio(e.alta, e.cese) * DIAS_POR_MES.objetivo, topeDias);
  }

  const indemnizacion = redondear(dias * salarioDiario);
  const exenta = Math.min(indemnizacion, LIMITE_EXENCION_IRPF);
  const importePreaviso = e.causa === CAUSAS_DESPIDO.objetivo ? redondear(preaviso * salarioDiario) : 0;

  return {
    salarioDiario: redondear(salarioDiario),
    mesesServicio: mesesServicio(e.alta, e.cese),
    mesesAntes2012,
    mesesDesde2012,
    diasIndemnizacion: redondear(dias),
    topeAplicado: topeDias > 0 && dias === topeDias,
    indemnizacion,
    exenta,
    sujetaIrpf: redondear(indemnizacion - exenta),
    preaviso: importePreaviso,
    total: redondear(indemnizacion + importePreaviso),
  };
}
