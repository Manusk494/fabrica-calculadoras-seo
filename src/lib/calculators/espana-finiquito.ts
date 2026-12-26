/**
 * Finiquito e indemnización - España. Parámetros vigentes en 2026 (texto consolidado consultado el 26/12/2026).
 * Importes brutos, relación laboral común.
 * Fuentes:
 * - Estatuto de los Trabajadores (RDL 2/2015), arts. 31, 38, 49.1.c, 53.1.b, 56.1 y DT 11.ª:
 *   https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430
 * - Ley 35/2006 del IRPF, art. 7.e (exención hasta 180.000 €): https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764
 * - AEAT, cuadro resumen de exenciones (el fin de contrato temporal no está exento):
 *   https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c02-irpf-cuestiones-generales/sujecion-irpf-aspectos-materiales/delimitacion-negativa-hecho-imponible-rentas-sujetas/rentas-exentas-articulo-7-ley-irpf/indemnizaciones-despido-cese-trabajador/cuadro-resumen.html
 * - CGPJ, guía de cálculo de indemnizaciones v0.6, julio 2026 (salario diario = anual / 365, meses incompletos
 *   como completos, topes en días; STS 651/2026: 12 mensualidades = 360 días):
 *   https://www.poderjudicial.es/stfls/CGPJ/UTILIDADES/Guia_pr%C3%A1ctica_legal_y_jurisprudencial_calculo_indemnizaciones_v06_actualizada_a_julio_2026.pdf
 * - Directiva 2003/88/CE, art. 7.2 (compensación de vacaciones al terminar la relación):
 *   https://www.boe.es/buscar/doc.php?id=DOUE-L-2003-81852
 */
import { exigirRango, redondear } from './util';

export const TIPOS_CESE = { sinIndemnizacion: 1, objetivo: 2, improcedente: 3, finTemporal: 4 } as const;
export type TipoCese = (typeof TIPOS_CESE)[keyof typeof TIPOS_CESE];

/** Días de salario por mes de servicio: días anuales / 12. */
const DIAS_POR_MES = { objetivo: 20 / 12, improcedenteAntes2012: 45 / 12, improcedente: 33 / 12 } as const;
export const TOPE_DIAS = { objetivo: 360, improcedente: 720, transitorio: 1260 } as const;
export const DIAS_ANUALES_FIN_TEMPORAL = 12;
export const LIMITE_EXENCION_IRPF = 180000;

export interface Antiguedad {
  /** Servicio desde el 12/02/2012 (o todo, si el contrato es posterior). */
  anios: number;
  meses: number;
  dias: number;
  /** Meses de servicio anteriores al 12/02/2012; un mes incompleto cuenta entero. */
  mesesAntes2012?: number;
}

/** Días de salario que corresponden como indemnización, ya con el tope aplicado. */
export function diasIndemnizacion(tipo: TipoCese, a: Antiguedad): number {
  if (!Object.values(TIPOS_CESE).includes(tipo)) throw new RangeError('Tipo de cese no válido.');
  const anios = Math.floor(exigirRango(a.anios, 'Años de antigüedad', 0, 60));
  const meses = Math.floor(exigirRango(a.meses, 'Meses de antigüedad', 0, 11));
  const dias = Math.floor(exigirRango(a.dias, 'Días de antigüedad', 0, 31));
  const antes = Math.floor(exigirRango(a.mesesAntes2012 ?? 0, 'Meses anteriores al 12/02/2012', 0, 720));
  const posteriores = anios * 12 + meses + (dias > 0 ? 1 : 0);

  switch (tipo) {
    case TIPOS_CESE.sinIndemnizacion:
      return 0;
    case TIPOS_CESE.objetivo:
      return Math.min((antes + posteriores) * DIAS_POR_MES.objetivo, TOPE_DIAS.objetivo);
    case TIPOS_CESE.improcedente: {
      const previos = antes * DIAS_POR_MES.improcedenteAntes2012;
      const tope = Math.min(Math.max(TOPE_DIAS.improcedente, previos), TOPE_DIAS.transitorio);
      return Math.min(previos + posteriores * DIAS_POR_MES.improcedente, tope);
    }
    case TIPOS_CESE.finTemporal: {
      if (antes > 0) throw new RangeError('Fin de contrato temporal: deja en 0 los meses anteriores a 2012.');
      // Se prorratea por días, no por meses.
      const servicio = anios * 365 + Math.round((meses * 365) / 12) + dias;
      return (servicio * DIAS_ANUALES_FIN_TEMPORAL) / 365;
    }
  }
}

export interface EntradaFiniquito extends Antiguedad {
  brutoAnual: number;
  /** 12 si las pagas extra están prorrateadas; 14 si se cobran aparte. */
  pagas: 12 | 14;
  tipoCese: TipoCese;
  /** Días del último mes trabajados y sin cobrar. */
  diasSalarioPendiente: number;
  /** 1: cada paga extra se genera en 12 meses; 2: en 6 meses. */
  devengoPagas: 1 | 2;
  diasPagaExtra1: number;
  diasPagaExtra2: number;
  /** Días naturales de vacaciones al año (mínimo legal: 30). */
  diasVacacionesAnuales: number;
  diasTrabajadosAnio: number;
  diasVacacionesDisfrutados: number;
}

export function calcularFiniquito(e: EntradaFiniquito) {
  const bruto = exigirRango(e.brutoAnual, 'Salario bruto anual');
  if (e.pagas !== 12 && e.pagas !== 14) throw new RangeError('Número de pagas: debe ser 12 o 14.');
  if (e.devengoPagas !== 1 && e.devengoPagas !== 2) throw new RangeError('Devengo de pagas extra no válido.');
  const pendientes = exigirRango(e.diasSalarioPendiente, 'Días de salario pendientes', 0, 31);
  const extra1 = exigirRango(e.diasPagaExtra1, 'Días de la primera paga extra', 0, 366);
  const extra2 = exigirRango(e.diasPagaExtra2, 'Días de la segunda paga extra', 0, 366);
  const vacAnuales = exigirRango(e.diasVacacionesAnuales, 'Días de vacaciones al año', 30, 365);
  const trabajados = exigirRango(e.diasTrabajadosAnio, 'Días trabajados en el año', 0, 366);
  const disfrutados = exigirRango(e.diasVacacionesDisfrutados, 'Días de vacaciones disfrutados', 0, 365);

  const salarioDiario = bruto / 365;
  const mensualidad = bruto / e.pagas;

  // Mes comercial de 30 días (criterio habitual; el convenio puede fijar otro).
  const salarioPendiente = redondear((mensualidad / 30) * Math.min(pendientes, 30));

  const periodo = e.devengoPagas === 1 ? 365 : 365 / 2;
  const proporcion = (d: number) => Math.min(1, d / periodo);
  const pagasExtra = e.pagas === 14 ? redondear(mensualidad * (proporcion(extra1) + proporcion(extra2))) : 0;

  const vacacionesPendientes = Math.max(0, vacAnuales * Math.min(1, trabajados / 365) - disfrutados);
  const vacaciones = redondear(vacacionesPendientes * salarioDiario);

  const diasIndem = diasIndemnizacion(e.tipoCese, e);
  const indemnizacion = redondear(diasIndem * salarioDiario);
  const conExencion = e.tipoCese === TIPOS_CESE.objetivo || e.tipoCese === TIPOS_CESE.improcedente;
  const indemnizacionExenta = conExencion ? Math.min(indemnizacion, LIMITE_EXENCION_IRPF) : 0;

  const finiquito = redondear(salarioPendiente + pagasExtra + vacaciones);
  return {
    salarioDiario: redondear(salarioDiario),
    salarioPendiente,
    pagasExtra,
    vacacionesPendientes: redondear(vacacionesPendientes),
    vacaciones,
    finiquito,
    diasIndemnizacion: redondear(diasIndem),
    indemnizacion,
    indemnizacionExenta,
    total: redondear(finiquito + indemnizacion),
  };
}
