/**
 * Horas extras dobles y triples por semana - México, vigencia 2026 y 2027.
 * Parámetros verificados el 31/12/2026. El límite de horas dobles sube a 10 en 2028, 11 en 2029
 * y 12 en 2030. La UMA cambia el 01/02/2027: revisar la exención desde esa fecha.
 * Fuentes:
 * - Decreto de reforma a la LFT (DOF 01/05/2026), arts. 66 (pago 100 % más), 68 (hasta 4 horas
 *   adicionales con 200 % más) y transitorio cuarto (9 horas en 2026 y 2027):
 *   https://dof.gob.mx/nota_detalle_popup.php?codigo=5786537
 * - LISR (última reforma DOF 13/11/2026), art. 93 fracc. I (exención del tiempo extraordinario):
 *   https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf
 * - Decreto de desindexación del salario mínimo, transitorio tercero (el tope se mide en UMA):
 *   https://dof.gob.mx/nota_detalle.php?codigo=5423663&fecha=27/01/2016
 * - INEGI, UMA 2026 ($117.31 diarios, vigente desde el 01/02/2026):
 *   https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/uma/uma2026.pdf
 */
import { UMA_DIARIA_2026 } from './mexico-salario-neto-isr';
import { exigirRango, redondear } from './util';

export const LIMITE_HORAS_DOBLES = 9;
export const LIMITE_HORAS_TRIPLES = 4;
export const TOPE_EXENCION_SEMANAL = redondear(5 * UMA_DIARIA_2026);

export function calcularHorasExtras(e: {
  salarioMensual: number;
  horasJornada: number;
  horasExtra: number;
  esSalarioMinimo: boolean;
}) {
  const salario = exigirRango(e.salarioMensual, 'Salario mensual');
  const jornada = exigirRango(e.horasJornada, 'Horas de tu jornada diaria', 1, 12);
  const horas = exigirRango(e.horasExtra, 'Horas extra en la semana', 0, LIMITE_HORAS_DOBLES + LIMITE_HORAS_TRIPLES);

  const valorHora = salario / 30 / jornada;
  const horasDobles = Math.min(horas, LIMITE_HORAS_DOBLES);
  const horasTriples = horas - horasDobles;
  const pagoDobles = redondear(valorHora * 2 * horasDobles);
  const pagoTriples = redondear(valorHora * 3 * horasTriples);
  const total = redondear(pagoDobles + pagoTriples);
  // Criterio conservador: las horas triples se consideran gravadas en su totalidad.
  const exento = e.esSalarioMinimo
    ? pagoDobles
    : Math.min(redondear(pagoDobles * 0.5), TOPE_EXENCION_SEMANAL);

  return {
    valorHora: redondear(valorHora),
    horasDobles, horasTriples, pagoDobles, pagoTriples, total,
    exento,
    gravado: redondear(total - exento),
  };
}
