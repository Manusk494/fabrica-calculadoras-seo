/**
 * Indemnización por despido sin justa causa - Argentina (LCT), régimen vigente desde el 06/03/2026.
 * Fuente oficial (consultada el 27/12/2026): Ley 20.744, texto actualizado en InfoLEG
 * https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm
 * - Art. 92 bis (Ley 27.742, 2024): período de prueba de 6 meses, ampliable por convenio a 8 o 12.
 * - Art. 123: SAC proporcional a lo devengado en el semestre.
 * - Arts. 150, 155 y 156: vacaciones proporcionales (sueldo / 25 por día).
 * - Arts. 231 a 233 (art. 231 inc. b según Ley 27.802, 2026): preaviso e integración del mes.
 * - Art. 245 (sustituido por Ley 27.802, B.O. 06/03/2026): antigüedad, tope de convenio y piso del 67 %.
 *   https://servicios.infoleg.gob.ar/infolegInternet/verNorma.do?id=423680
 * El SAC sobre preaviso, integración y vacaciones NO surge de estos artículos: es un criterio de
 * liquidación habitual y por eso es opcional.
 * El tope del art. 245 depende de cada convenio colectivo: no hay un valor nacional, lo informa el usuario.
 */
import { exigirRango, redondear } from './util';

/** Piso de la base del art. 245 cuando se aplica el tope de convenio. */
export const PISO_TOPE = 0.67;
/** Días por mes de un año no bisiesto. */
const DIAS_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export interface EntradaDespidoArgentina {
  /** Mejor remuneración mensual, normal y habitual del último año (art. 245). */
  mejorRemuneracion: number;
  /** Sueldo bruto mensual al momento del despido. */
  sueldoActual: number;
  /** Tope del convenio (3 veces el salario promedio). 0 = no se aplica tope. */
  topeConvenio: number;
  /** Antigüedad a la fecha del despido. */
  anios: number;
  meses: number;
  dias: number;
  /** Fecha del despido. */
  diaDespido: number;
  mesDespido: number;
  mesesPrueba: 6 | 8 | 12;
  preavisoOtorgado: boolean;
  incluirSac: boolean;
}

const entero = (v: number, etiqueta: string, min: number, max: number): number =>
  Math.floor(exigirRango(v, etiqueta, min, max));

export function calcularDespidoArgentina(e: EntradaDespidoArgentina) {
  const mejor = exigirRango(e.mejorRemuneracion, 'Mejor remuneración');
  const sueldo = exigirRango(e.sueldoActual, 'Sueldo actual');
  const tope = exigirRango(e.topeConvenio, 'Tope de convenio');
  const anios = entero(e.anios, 'Años de antigüedad', 0, 60);
  const meses = entero(e.meses, 'Meses de antigüedad', 0, 11);
  const dias = entero(e.dias, 'Días de antigüedad', 0, 30);
  const mes = entero(e.mesDespido, 'Mes del despido', 1, 12);
  const diasDelMes = DIAS_MES[mes - 1];
  const dia = entero(e.diaDespido, 'Día del despido', 1, diasDelMes);

  const enPrueba = anios * 12 + meses < e.mesesPrueba;

  // Art. 245: un sueldo por año o fracción mayor de 3 meses, con un mínimo de un sueldo.
  const fraccion = meses > 3 || (meses === 3 && dias > 0) ? 1 : 0;
  const periodos = enPrueba ? 0 : Math.max(1, anios + fraccion);
  const topeEfectivo = tope > 0 ? Math.max(tope, mejor * PISO_TOPE) : Infinity;
  const base = Math.min(mejor, topeEfectivo);
  const antiguedad = redondear(base * periodos);

  // Arts. 231 a 233: no corresponden en período de prueba ni si se otorgó el preaviso.
  const sinPreaviso = !enPrueba && !e.preavisoOtorgado;
  const masDeCinco = anios > 5 || (anios === 5 && (meses > 0 || dias > 0));
  const mesesPreaviso = sinPreaviso ? (masDeCinco ? 2 : 1) : 0;
  const preaviso = redondear(sueldo * mesesPreaviso);
  const integracion = sinPreaviso ? redondear((sueldo / diasDelMes) * (diasDelMes - dia)) : 0;

  // Liquidación final. Si ingresó hace menos de un año, se limita a lo efectivamente trabajado.
  const diaDelAnio = DIAS_MES.slice(0, mes - 1).reduce((a, b) => a + b, 0) + dia;
  const diasAntiguedad = anios > 0 ? Infinity : Math.round((meses * 365) / 12) + dias;
  const diasTrabajados = redondear((sueldo / diasDelMes) * Math.min(dia, diasAntiguedad));

  const mesesSemestre = Math.min(((mes - 1) % 6) + dia / diasDelMes, anios * 12 + meses + dias / 30);
  const sacProporcional = redondear((sueldo * mesesSemestre) / 12);

  // Art. 150: los días de vacaciones se definen con la antigüedad al 31 de diciembre.
  const aniosAlCierre = anios + meses / 12 + (dias + 365 - diaDelAnio) / 365;
  const diasAnuales = aniosAlCierre > 20 ? 35 : aniosAlCierre > 10 ? 28 : aniosAlCierre > 5 ? 21 : 14;
  const diasVacaciones = (diasAnuales * Math.min(diaDelAnio, diasAntiguedad)) / 365;
  const vacaciones = redondear((sueldo / 25) * diasVacaciones);

  const sacSobreRubros = e.incluirSac ? redondear((preaviso + integracion + vacaciones) / 12) : 0;
  const indemnizaciones = redondear(antiguedad + preaviso + integracion);

  return {
    enPrueba,
    periodos,
    base: redondear(base),
    topeAplicado: periodos > 0 && base < mejor,
    antiguedad,
    mesesPreaviso,
    preaviso,
    integracion,
    indemnizaciones,
    diasTrabajados,
    sacProporcional,
    diasVacaciones: redondear(diasVacaciones),
    vacaciones,
    sacSobreRubros,
    total: redondear(indemnizaciones + diasTrabajados + sacProporcional + vacaciones + sacSobreRubros),
  };
}
