/**
 * Sueldo neto e IRPF - España, ejercicio 2026. Estimación anual, contrato indefinido, territorio común.
 * Fuentes:
 * - Orden PJC/297/2026 (cotización 2026: base máxima, MEI, solidaridad): https://www.boe.es/buscar/act.php?id=BOE-A-2026-7296
 * - AEAT, algoritmo de retenciones 2026 (gastos, reducción art. 20, mínimos, escala):
 *   https://sede.agenciatributaria.gob.es/static_files/Sede/Programas_ayuda/Retenciones/2026/ALGORITMO_2026.pdf
 * - Real Decreto-ley 5/2026 (deducción por rendimientos del trabajo vinculada al SMI):
 *   https://www.boe.es/buscar/doc.php?id=BOE-A-2026-3810
 * - Ley 35/2006 del IRPF: https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764
 */
import { exigirRango, impuestoProgresivo, redondear, type Tramo } from './util';

export const BASE_MAXIMA_MENSUAL_2026 = 5101.2;
/** Contingencias comunes 4,70 + desempleo 1,55 + FP 0,10 + MEI 0,15 (el MEI de 2025 era 0,13). */
export const TIPOS_TRABAJADOR = { comunes: 0.047, desempleo: 0.0155, formacion: 0.001, mei: 0.0015 } as const;
const TIPO_TOTAL = Object.values(TIPOS_TRABAJADOR).reduce((a, b) => a + b, 0);

/** Cotización de solidaridad (parte del trabajador) sobre el exceso mensual de la base máxima. */
const SOLIDARIDAD: Tramo[] = [
  { hasta: BASE_MAXIMA_MENSUAL_2026 * 0.1, tasa: 0.0019 },
  { hasta: BASE_MAXIMA_MENSUAL_2026 * 0.5, tasa: 0.0021 },
  { hasta: Infinity, tasa: 0.0024 },
];

/** Escala de referencia (estatal + autonómica) usada por la AEAT para retenciones. */
export const ESCALA_IRPF: Tramo[] = [
  { hasta: 12450, tasa: 0.19 },
  { hasta: 20200, tasa: 0.24 },
  { hasta: 35200, tasa: 0.30 },
  { hasta: 60000, tasa: 0.37 },
  { hasta: 300000, tasa: 0.45 },
  { hasta: Infinity, tasa: 0.47 },
];

export function reduccionTrabajo(rnt: number): number {
  if (rnt <= 14852) return 7302;
  if (rnt <= 17673.52) return 7302 - 1.75 * (rnt - 14852);
  if (rnt < 19747.5) return Math.max(0, 2364.34 - 1.14 * (rnt - 17673.52));
  return 0;
}

export function minimoDescendientes(hijos: number, menoresDeTres = 0): number {
  const importes = [2400, 2700, 4000];
  let total = 0;
  for (let i = 0; i < hijos; i++) total += importes[i] ?? 4500;
  return total + menoresDeTres * 2800;
}

export interface EntradaEspana {
  brutoAnual: number;
  pagas: 12 | 14;
  hijos?: number;
  hijosMenoresDeTres?: number;
  /** 50 si el mínimo por descendientes se reparte entre dos progenitores. */
  porcentajeMinimoHijos?: 50 | 100;
}

export function calcularEspana(e: EntradaEspana) {
  const bruto = exigirRango(e.brutoAnual, 'Salario bruto anual');
  if (e.pagas !== 12 && e.pagas !== 14) throw new RangeError('Número de pagas: debe ser 12 o 14.');
  const hijos = Math.floor(exigirRango(e.hijos ?? 0, 'Hijos a cargo', 0, 20));
  const menores = Math.floor(exigirRango(e.hijosMenoresDeTres ?? 0, 'Hijos menores de 3 años', 0, hijos));
  const reparto = (e.porcentajeMinimoHijos ?? 50) / 100;

  const mensualProrrateado = bruto / 12;
  const baseCotizacion = Math.min(mensualProrrateado, BASE_MAXIMA_MENSUAL_2026) * 12;
  const solidaridad = redondear(
    impuestoProgresivo(Math.max(0, mensualProrrateado - BASE_MAXIMA_MENSUAL_2026), SOLIDARIDAD) * 12,
  );
  const seguridadSocial = redondear(baseCotizacion * TIPO_TOTAL + solidaridad);

  const rendimientoNeto = Math.max(0, bruto - seguridadSocial);
  const gastos = Math.min(2000, rendimientoNeto);
  const reduccion = reduccionTrabajo(rendimientoNeto);
  const baseLiquidable = Math.max(0, rendimientoNeto - gastos - reduccion);
  const minimo = 5550 + minimoDescendientes(hijos, menores) * reparto;

  const cuotaIntegra = Math.max(
    0,
    impuestoProgresivo(baseLiquidable, ESCALA_IRPF) - impuestoProgresivo(minimo, ESCALA_IRPF),
  );
  const deduccionSmi = Math.min(cuotaIntegra, Math.max(0, 590.89 - 0.2 * Math.max(0, bruto - 17094)));
  const irpf = redondear(cuotaIntegra - deduccionSmi);
  const netoAnual = redondear(bruto - seguridadSocial - irpf);

  return {
    bruto, seguridadSocial, solidaridad, irpf, netoAnual, minimo,
    gastos, reduccion: redondear(reduccion),
    baseLiquidable: redondear(baseLiquidable),
    deduccionSmi: redondear(deduccionSmi),
    retencionEfectiva: bruto > 0 ? (irpf / bruto) * 100 : 0,
    netoPorPaga: redondear(netoAnual / e.pagas),
    netoMensualPromedio: redondear(netoAnual / 12),
    pagas: e.pagas,
  };
}
