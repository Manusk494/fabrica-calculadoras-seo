/**
 * Vacaciones y prima vacacional - México, ejercicio 2026.
 * Parámetros verificados el 28/12/2026. Desde 2027 deben revisarse la tarifa del ISR y,
 * a partir del 01/02/2027, la UMA.
 * Fuentes:
 * - Ley Federal del Trabajo (última reforma DOF 14/05/2026), art. 76 (días de vacaciones),
 *   art. 80 (prima mínima de 25 %) y art. 89 (salario mensual entre 30):
 *   https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf
 * - LISR, art. 93 fracc. XIV (prima vacacional exenta hasta 15 días) y art. 96:
 *   https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf
 * - Decreto de desindexación del salario mínimo, transitorio tercero (la exención se mide en UMA):
 *   https://dof.gob.mx/nota_detalle.php?codigo=5423663&fecha=27/01/2016
 * - INEGI, UMA 2026 ($117.31 diarios, vigente desde el 01/02/2026): https://www.inegi.org.mx/temas/uma/
 * - Reglamento de la LISR, art. 174 (retención opcional sobre primas vacacionales):
 *   https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_LISR_060516.pdf
 * - SAT, Anexo 8 RMF 2026 (DOF 28/12/2025), tarifa mensual art. 96:
 *   https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf
 */
import { isrAguinaldo } from './mexico-aguinaldo';
import { diasVacaciones } from './mexico-finiquito-liquidacion';
import { UMA_DIARIA_2026 } from './mexico-salario-neto-isr';
import { exigirRango, redondear } from './util';

export const PORCENTAJE_PRIMA_MINIMO = 25;
export const EXENCION_PRIMA_VACACIONAL_2026 = redondear(15 * UMA_DIARIA_2026);

export function calcularPrimaVacacional(e: {
  salarioMensual: number;
  aniosServicio: number;
  porcentajePrima: number;
}) {
  const salario = exigirRango(e.salarioMensual, 'Salario bruto mensual');
  const anios = exigirRango(e.aniosServicio, 'Años de servicio cumplidos', 1, 60);
  if (!Number.isInteger(anios)) throw new RangeError('Años de servicio cumplidos: se requiere un número entero.');
  const porcentaje = exigirRango(e.porcentajePrima, 'Prima vacacional (%)', PORCENTAJE_PRIMA_MINIMO, 100);

  const dias = diasVacaciones(anios);
  const salarioDiario = salario / 30;
  const vacaciones = redondear(salarioDiario * dias);
  const prima = redondear(salarioDiario * dias * (porcentaje / 100));
  const exento = Math.min(prima, EXENCION_PRIMA_VACACIONAL_2026);
  const gravado = redondear(prima - exento);
  // El art. 174 RLISR usa el mismo procedimiento para el aguinaldo y la prima vacacional.
  const isr = isrAguinaldo(gravado, salario);
  return {
    dias,
    salarioDiario: redondear(salarioDiario),
    vacaciones, prima, exento, gravado, isr,
    primaNeta: redondear(prima - isr),
  };
}
