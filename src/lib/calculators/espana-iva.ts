/**
 * IVA (21 %, 10 % y 4 %) - España (Península y Baleares), ejercicio 2026.
 * Parámetros verificados el 30/12/2026.
 * Fuentes:
 * - Ley 37/1992 del IVA, texto consolidado del BOE (última actualización publicada el 25/11/2026):
 *   art. 3 (territorio), art. 90.Uno (21 %), art. 91.Uno (10 %) y art. 91.Dos (4 %):
 *   https://www.boe.es/buscar/act.php?id=BOE-A-1992-28740
 * - AEAT, «Tipos impositivos en el IVA 2026»:
 *   https://sede.agenciatributaria.gob.es/static_files/Sede/Tema/IVA/IVA_reperc/Tipos_IVA_2026_26_02_2026.pdf
 */
import { exigirRango, redondear } from './util';

export const TIPO_IVA_GENERAL = 21;
export const TIPO_IVA_REDUCIDO = 10;
export const TIPO_IVA_SUPERREDUCIDO = 4;

const TIPOS: readonly number[] = [TIPO_IVA_GENERAL, TIPO_IVA_REDUCIDO, TIPO_IVA_SUPERREDUCIDO];

export function calcularIvaEspana(e: { importe: number; tipo: number; incluyeIva: boolean }) {
  const importe = redondear(exigirRango(e.importe, 'Importe'));
  if (!TIPOS.includes(e.tipo)) {
    throw new RangeError('Tipo de IVA: elige 21 %, 10 % o 4 %.');
  }
  const factor = e.tipo / 100;
  // Al desglosar, la cuota es la diferencia para que base + IVA cuadre con el total.
  const base = e.incluyeIva ? redondear(importe / (1 + factor)) : importe;
  const cuota = e.incluyeIva ? redondear(importe - base) : redondear(importe * factor);
  const total = e.incluyeIva ? importe : redondear(importe + cuota);
  return { base, cuota, total, tipo: e.tipo };
}
