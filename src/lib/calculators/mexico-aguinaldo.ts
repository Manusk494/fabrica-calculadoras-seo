/**
 * Aguinaldo y retención de ISR - México, aguinaldo del ejercicio 2026.
 * Parámetros verificados el 25/12/2026.
 * Fuentes:
 * - Ley Federal del Trabajo, art. 87 (15 días mínimo, antes del 20 de diciembre, proporcional)
 *   y art. 89 (salario mensual entre 30): https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf
 * - LISR, art. 93 fracc. XIV (exención de 30 días) y art. 96: https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf
 * - Decreto de desindexación del salario mínimo, transitorio tercero (la exención se mide en UMA):
 *   https://dof.gob.mx/nota_detalle.php?codigo=5423663&fecha=27/01/2016
 * - INEGI, UMA 2026 ($117.31 diarios, vigente desde el 01/02/2026):
 *   https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/uma/uma2026.pdf
 * - Reglamento de la LISR, art. 174 (retención opcional sobre la gratificación anual):
 *   https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_LISR_060516.pdf
 * - SAT, Anexo 8 RMF 2026 (DOF 28/12/2025), tarifa mensual art. 96:
 *   https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf
 */
import { TARIFA_ISR_MENSUAL, UMA_DIARIA_2026 } from './mexico-salario-neto-isr';
import { exigirRango, redondear } from './util';

export const DIAS_AGUINALDO_MINIMO = 15;
export const EXENCION_AGUINALDO_2026 = redondear(30 * UMA_DIARIA_2026);

/** Tarifa mensual sin redondear: el art. 174 obtiene una tasa a partir de diferencias pequeñas. */
function tarifaSinRedondeo(ingreso: number): number {
  const fila = [...TARIFA_ISR_MENSUAL].reverse().find(([li]) => ingreso >= li);
  if (!fila) return 0;
  const [li, cuota, pct] = fila;
  return cuota + (ingreso - li) * (pct / 100);
}

/** Aguinaldo bruto, proporcional a los días trabajados en el año (2026: 365 días). */
export function aguinaldoBruto(salarioMensual: number, diasAguinaldo: number, diasTrabajados: number): number {
  return redondear((salarioMensual / 30) * diasAguinaldo * (diasTrabajados / 365));
}

/** Retención según el art. 174 RLISR. No incluye el subsidio para el empleo. */
export function isrAguinaldo(gravado: number, salarioMensual: number): number {
  const mensualizado = (gravado / 365) * 30.4;
  if (mensualizado <= 0) return 0;
  const diferencia = tarifaSinRedondeo(salarioMensual + mensualizado) - tarifaSinRedondeo(salarioMensual);
  return redondear(gravado * (diferencia / mensualizado));
}

export function calcularAguinaldoMexico(e: {
  salarioMensual: number;
  diasAguinaldo: number;
  diasTrabajados: number;
}) {
  const salario = exigirRango(e.salarioMensual, 'Salario bruto mensual');
  const diasAguinaldo = exigirRango(e.diasAguinaldo, 'Días de aguinaldo', DIAS_AGUINALDO_MINIMO, 365);
  const diasTrabajados = exigirRango(e.diasTrabajados, 'Días trabajados en el año', 0, 365);

  const bruto = aguinaldoBruto(salario, diasAguinaldo, diasTrabajados);
  const exento = Math.min(bruto, EXENCION_AGUINALDO_2026);
  const gravado = redondear(bruto - exento);
  const isr = isrAguinaldo(gravado, salario);
  return {
    bruto, exento, gravado, isr,
    neto: redondear(bruto - isr),
    tasaEfectiva: bruto > 0 ? (isr / bruto) * 100 : 0,
  };
}
