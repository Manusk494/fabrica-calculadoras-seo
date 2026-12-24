/**
 * Salario neto mensual e ISR - México, ejercicio 2026 (parámetros de febrero a diciembre).
 * Fuentes:
 * - SAT, Anexo 8 RMF 2026 (DOF 28/12/2025), tarifa mensual art. 96 LISR:
 *   https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf
 * - Decreto de subsidio para el empleo (DOF 31/12/2025):
 *   https://dof.gob.mx/nota_detalle.php?codigo=5777649&fecha=31%2F12%2F2025
 * - INEGI, UMA 2026: https://www.inegi.org.mx/temas/uma/
 * - CONASAMI, salario mínimo 2026: https://www.gob.mx/cms/uploads/attachment/file/1041936/Resoluci_n_SM_2026_DOF251209.pdf
 * - Ley del Seguro Social, arts. 25, 28, 36, 106, 107, 147 y 168:
 *   https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf
 */
import { exigirRango, redondear } from './util';

export const UMA_DIARIA_2026 = 117.31;
export const SALARIO_MINIMO_DIARIO_2026 = 315.04;
export const DIAS_MES = 30.4;
/** Aguinaldo 15 días, 12 de vacaciones y prima vacacional 25 % (primer año). */
export const FACTOR_INTEGRACION = 1.0493;
export const SUBSIDIO_MENSUAL = redondear(UMA_DIARIA_2026 * DIAS_MES * 0.1502);
export const LIMITE_SUBSIDIO = 11492.66;

/** [límite inferior, cuota fija, porcentaje sobre excedente] */
export const TARIFA_ISR_MENSUAL: ReadonlyArray<readonly [number, number, number]> = [
  [0.01, 0, 1.92],
  [844.60, 16.22, 6.40],
  [7168.52, 420.95, 10.88],
  [12598.03, 1011.68, 16.00],
  [14644.65, 1339.14, 17.92],
  [17533.65, 1856.84, 21.36],
  [35362.84, 5665.16, 23.52],
  [55736.69, 10457.09, 30.00],
  [106410.51, 25659.23, 32.00],
  [141880.67, 37009.69, 34.00],
  [425642.00, 133488.54, 35.00],
];

export function isrSegunTarifa(ingreso: number): number {
  const fila = [...TARIFA_ISR_MENSUAL].reverse().find(([li]) => ingreso >= li);
  if (!fila) return 0;
  const [li, cuota, pct] = fila;
  return redondear(cuota + (ingreso - li) * (pct / 100));
}

export function cuotaObreraImss(salarioMensual: number): number {
  const sbc = Math.min((salarioMensual / DIAS_MES) * FACTOR_INTEGRACION, 25 * UMA_DIARIA_2026);
  const excedente = Math.max(0, sbc - 3 * UMA_DIARIA_2026) * 0.004;
  // Prestaciones en dinero 0,25 + gastos médicos pensionados 0,375 + invalidez y vida 0,625 + cesantía y vejez 1,125
  return redondear((excedente + sbc * 0.02375) * DIAS_MES);
}

export function calcularMexico(e: { salarioBruto: number }) {
  const bruto = exigirRango(e.salarioBruto, 'Salario bruto mensual');
  // Con salario mínimo no hay retención de ISR (art. 96 LISR) y el patrón paga la cuota obrera (art. 36 LSS).
  const esMinimo = bruto <= redondear(SALARIO_MINIMO_DIARIO_2026 * DIAS_MES);

  const isrTarifa = esMinimo ? 0 : isrSegunTarifa(bruto);
  const subsidio = bruto <= LIMITE_SUBSIDIO ? Math.min(SUBSIDIO_MENSUAL, isrTarifa) : 0;
  const isr = redondear(isrTarifa - subsidio);
  const imss = esMinimo ? 0 : cuotaObreraImss(bruto);
  const neto = redondear(bruto - isr - imss);
  return {
    bruto, isrTarifa, subsidio, isr, imss, neto, esMinimo,
    tasaEfectiva: bruto > 0 ? ((isr + imss) / bruto) * 100 : 0,
  };
}
