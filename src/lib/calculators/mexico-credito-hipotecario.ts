/**
 * Crédito hipotecario a tasa fija con pagos mensuales iguales y tabla de amortización - México.
 * Vigencia de los parámetros: 2026-2027 (consultados el 01/01/2027).
 * Fuentes:
 * - Banco de México, SIE cuadro CF303. Hipotecas a tasa fija en pesos, noviembre de 2026: tasa promedio
 *   simple 11.09 % (mínima 9.00 %, máxima 21.13 %):
 *   https://www.banxico.org.mx/SieInternet/consultarDirectorioInternetAction.do?sector=18&accion=consultarCuadro&idCuadro=CF303&locale=es
 * - Ley del ISR, art. 151, fracc. IV (intereses reales deducibles; créditos de hasta 750,000 UDIs):
 *   https://www.gob.mx/cms/uploads/attachment/file/984909/LISR_ART_151_FRACCION_IV.pdf
 *
 * Fórmula: pago = C · i / (1 − (1 + i)^−n), con i = tasa anual / 12 y n = número de meses.
 * Si i = 0, pago = C / n. La comisión y los seguros los captura el usuario: no hay un valor oficial.
 */
import { exigirRango, redondear } from './util';

export const TASA_PROMEDIO_BANXICO = { valor: 11.09, mes: 'noviembre de 2026' } as const;

export interface EntradaCreditoHipotecario {
  /** Monto del crédito en MXN. */
  monto: number;
  anios: number;
  /** Tasa de interés ordinaria anual fija, en %. */
  tasaAnual: number;
  /** Comisión por apertura en % del monto (pago único). */
  comisionApertura: number;
  /** Seguros y otros cargos fijos por mes, en MXN. */
  segurosMensuales: number;
}

export interface FilaAmortizacion {
  mes: number;
  interes: number;
  capital: number;
  saldo: number;
}

export interface ResumenAnual {
  anio: number;
  interes: number;
  capital: number;
  saldo: number;
}

export function calcularCreditoHipotecario(e: EntradaCreditoHipotecario) {
  const monto = exigirRango(e.monto, 'Monto del crédito', 1000, 1e9);
  const anios = exigirRango(e.anios, 'Plazo en años', 1, 30);
  if (!Number.isInteger(anios)) throw new RangeError('Plazo en años: debe ser un número entero.');
  const tasaAnual = exigirRango(e.tasaAnual, 'Tasa de interés anual', 0, 50);
  const comisionPct = exigirRango(e.comisionApertura, 'Comisión por apertura', 0, 10);
  const seguros = exigirRango(e.segurosMensuales, 'Seguros mensuales', 0, 1e6);

  const meses = anios * 12;
  const i = tasaAnual / 100 / 12;
  const pago = i === 0 ? monto / meses : (monto * i) / -Math.expm1(-meses * Math.log1p(i));

  // Se acumula sin redondear; solo se redondea lo que se muestra.
  const tabla: FilaAmortizacion[] = [];
  const resumenAnual: ResumenAnual[] = [];
  let saldo = monto;
  let interesAnio = 0;
  let capitalAnio = 0;
  for (let mes = 1; mes <= meses; mes++) {
    const interes = saldo * i;
    const capital = pago - interes;
    saldo = mes === meses ? 0 : saldo - capital;
    interesAnio += interes;
    capitalAnio += capital;
    tabla.push({ mes, interes: redondear(interes), capital: redondear(capital), saldo: redondear(saldo) });
    if (mes % 12 === 0) {
      resumenAnual.push({ anio: mes / 12, interes: redondear(interesAnio), capital: redondear(capitalAnio), saldo: redondear(saldo) });
      interesAnio = 0;
      capitalAnio = 0;
    }
  }

  const totalCredito = redondear(pago * meses);
  const comision = redondear((monto * comisionPct) / 100);
  const totalSeguros = redondear(seguros * meses);

  return {
    meses,
    pago: redondear(pago),
    pagoConSeguros: redondear(pago + seguros),
    totalIntereses: redondear(totalCredito - monto),
    comision,
    totalSeguros,
    totalPagado: redondear(totalCredito + comision + totalSeguros),
    tabla,
    resumenAnual,
  };
}
