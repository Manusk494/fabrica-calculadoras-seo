/**
 * Finiquito y liquidación - México, bajas del 01/02/2026 al 31/12/2026.
 * Parámetros verificados el 27/12/2026.
 * Fuentes:
 * - Ley Federal del Trabajo (última reforma DOF 14/05/2026), arts. 48, 49, 50, 52, 76, 79, 80, 84, 87,
 *   89, 162, 485 y 486: https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf
 * - LISR (última reforma DOF 13/11/2026), arts. 93 fracc. XIII y XIV, 95 y 96:
 *   https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf
 * - Reglamento de la LISR, arts. 172 y 174: https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_LISR_060516.pdf
 * - SAT, Anexo 8 RMF 2026 (DOF 28/12/2025), tarifa mensual art. 96:
 *   https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf
 * - INEGI, UMA 2026 ($117.31): https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/uma/uma2026.pdf
 * - CONASAMI, salarios mínimos 2026 ($315.04 general, $440.87 Zona Libre de la Frontera Norte):
 *   https://www.gob.mx/cms/uploads/attachment/file/1041936/Resoluci_n_SM_2026_DOF251209.pdf
 * Desde el 01/01/2027 cambian los salarios mínimos ($348.12 y $462.91): estos parámetros no aplican.
 */
import { isrAguinaldo } from './mexico-aguinaldo';
import { DIAS_MES, isrSegunTarifa, SALARIO_MINIMO_DIARIO_2026, UMA_DIARIA_2026 } from './mexico-salario-neto-isr';
import { exigirRango, redondear } from './util';

export const SALARIO_MINIMO_FRONTERA_2026 = 440.87;

export const TIPOS_BAJA = {
  1: 'renuncia',
  2: 'despidoJustificado',
  3: 'despidoInjustificado',
  4: 'rescisionPorElTrabajador',
} as const;
export type TipoBaja = (typeof TIPOS_BAJA)[keyof typeof TIPOS_BAJA];

/** Días de vacaciones del año de servicio número `anio` (art. 76 LFT). */
export function diasVacaciones(anio: number): number {
  return anio <= 5 ? 10 + 2 * anio : 22 + 2 * Math.floor((anio - 6) / 5);
}

/**
 * Retención sobre pagos por separación (art. 96 LISR, último sueldo mensual ordinario).
 * Si la parte gravada es menor que el sueldo, se le aplica directamente la tarifa.
 */
export function isrSeparacion(gravado: number, salarioMensual: number): number {
  if (gravado <= 0) return 0;
  if (gravado < salarioMensual) return isrSegunTarifa(gravado);
  return redondear(gravado * (isrSegunTarifa(salarioMensual) / salarioMensual));
}

export interface EntradaFiniquitoMexico {
  salarioMensual: number;
  tipoBaja: TipoBaja;
  aniosCompletos: number;
  diasDesdeAniversario: number;
  diasTrabajadosAnio: number;
  diasSalarioPendiente: number;
  diasAguinaldo: number;
  porcentajePrimaVacacional: number;
  diasVacacionesPendientes: number;
  diasVacacionesDisfrutados: number;
  zonaFronteraNorte: boolean;
  incluirVeinteDias: boolean;
}

function exigirEntero(valor: number, etiqueta: string, min: number, max: number): number {
  exigirRango(valor, etiqueta, min, max);
  if (!Number.isInteger(valor)) throw new RangeError(`${etiqueta}: se requiere un número entero.`);
  return valor;
}

export function calcularFiniquitoMexico(e: EntradaFiniquitoMexico) {
  const salario = exigirRango(e.salarioMensual, 'Salario bruto mensual');
  const anios = exigirEntero(e.aniosCompletos, 'Años completos de antigüedad', 0, 60);
  const diasAniv = exigirEntero(e.diasDesdeAniversario, 'Días desde el último aniversario', 0, 364);
  const diasAnio = exigirRango(e.diasTrabajadosAnio, 'Días trabajados en 2026', 0, 365);
  const diasPendientes = exigirRango(e.diasSalarioPendiente, 'Días de salario pendientes', 0, 31);
  const diasAguinaldo = exigirRango(e.diasAguinaldo, 'Días de aguinaldo', 15, 365);
  const primaPct = exigirRango(e.porcentajePrimaVacacional, 'Prima vacacional (%)', 25, 100) / 100;
  const vacAnteriores = exigirRango(e.diasVacacionesPendientes, 'Días de vacaciones de años anteriores', 0, 365);
  const vacDisfrutadas = exigirRango(e.diasVacacionesDisfrutados, 'Días de vacaciones ya disfrutados', 0, 365);
  if (!Object.values(TIPOS_BAJA).includes(e.tipoBaja)) throw new RangeError('Motivo de baja no válido.');

  const diario = salario / 30; // art. 89 LFT
  const salarioMinimo = e.zonaFronteraNorte ? SALARIO_MINIMO_FRONTERA_2026 : SALARIO_MINIMO_DIARIO_2026;
  const antiguedad = anios + diasAniv / 365;
  const vacacionesDelAnio = diasVacaciones(anios + 1);

  // Finiquito
  const salarioPendiente = redondear(diario * diasPendientes);
  const aguinaldo = redondear(diario * diasAguinaldo * (diasAnio / 365));
  const diasPorPagar = vacAnteriores + Math.max(0, vacacionesDelAnio * (diasAniv / 365) - vacDisfrutadas);
  const vacaciones = redondear(diario * diasPorPagar);
  const primaVacacional = redondear(vacaciones * primaPct);
  const finiquito = redondear(salarioPendiente + aguinaldo + vacaciones + primaVacacional);

  // Liquidación
  const factorIntegracion = 1 + (diasAguinaldo + vacacionesDelAnio * primaPct) / 365;
  const salarioIntegrado = Math.max(diario * factorIntegracion, salarioMinimo); // arts. 84, 89 y 485
  const conIndemnizacion = e.tipoBaja === 'despidoInjustificado' || e.tipoBaja === 'rescisionPorElTrabajador';
  const conVeinteDias = e.tipoBaja === 'rescisionPorElTrabajador'
    || (e.tipoBaja === 'despidoInjustificado' && e.incluirVeinteDias);
  const tresMeses = conIndemnizacion ? redondear(salarioIntegrado * 90) : 0;
  const veinteDias = conVeinteDias ? redondear(salarioIntegrado * 20 * antiguedad) : 0;
  const tienePrima = e.tipoBaja !== 'renuncia' || anios >= 15; // art. 162 fracc. III
  const salarioTopado = Math.min(Math.max(diario, salarioMinimo), 2 * salarioMinimo); // arts. 485 y 486
  const primaAntiguedad = tienePrima ? redondear(salarioTopado * 12 * antiguedad) : 0;
  const liquidacion = redondear(tresMeses + veinteDias + primaAntiguedad);

  // ISR
  const exentoAguinaldo = Math.min(aguinaldo, redondear(30 * UMA_DIARIA_2026));
  const exentoPrimaVacacional = Math.min(primaVacacional, redondear(15 * UMA_DIARIA_2026));
  const gratificacionesGravadas = redondear(aguinaldo - exentoAguinaldo + primaVacacional - exentoPrimaVacacional);
  // Fracción de más de seis meses cuenta como año completo (art. 93 fracc. XIII).
  const aniosExencion = anios + (diasAniv > 365 / 2 ? 1 : 0);
  const exentoSeparacion = Math.min(liquidacion, redondear(90 * UMA_DIARIA_2026 * aniosExencion));
  const separacionGravada = redondear(liquidacion - exentoSeparacion);

  const esMinimo = salario <= redondear(salarioMinimo * DIAS_MES);
  const isrOrdinario = esMinimo || salario === 0
    ? 0
    : redondear((salarioPendiente + vacaciones) * (isrSegunTarifa(salario) / salario));
  const isrGratificaciones = isrAguinaldo(gratificacionesGravadas, salario);
  const isrLiquidacion = isrSeparacion(separacionGravada, salario);
  const isr = redondear(isrOrdinario + isrGratificaciones + isrLiquidacion);
  const total = redondear(finiquito + liquidacion);

  return {
    salarioPendiente, aguinaldo, vacaciones, primaVacacional, finiquito,
    salarioIntegrado: redondear(salarioIntegrado),
    tresMeses, veinteDias, primaAntiguedad, liquidacion,
    total,
    exento: redondear(exentoAguinaldo + exentoPrimaVacacional + exentoSeparacion),
    isrOrdinario, isrGratificaciones, isrLiquidacion, isr,
    neto: redondear(total - isr),
  };
}
