/**
 * Salario líquido e IRPF (Categoría II) - Uruguay, ejercicio 2026 (vigencia 01/2026).
 * Fuentes:
 * - BPS, Comunicado R 5/2026 (BPC, escala y deducciones IRPF):
 *   https://www.bps.gub.uy/bps/file/23860/3/2026---comunicado-r-5---valores-escalas-irpf-2026.pdf
 * - BPS, tasas FONASA: https://www.bps.gub.uy/10314/tasas-fonasa.html
 * - BPS, tope de aportación jubilatoria 2026:
 *   https://www.bps.gub.uy/bps/file/24270/1/tributacion-y-recaudacion-de-contribuciones-especiales-de-seguridad-social.pdf
 * - Decreto 148/007 art. 63 (incremento del 6 %): http://www.impo.com.uy/bases/decretos/148-2007/63
 */
import { exigirRango, impuestoProgresivo, redondear, type Tramo } from './util';

export const BPC_2026 = 6864;
export const TOPE_JUBILATORIO_2026 = 288836;
const TASA_JUBILATORIA = 0.15;
const TASA_FRL = 0.001;

const escala: Tramo[] = (
  [[7, 0], [10, 0.10], [15, 0.15], [30, 0.24], [50, 0.25], [75, 0.27], [115, 0.31], [Infinity, 0.36]] as const
).map(([bpc, tasa]) => ({ hasta: bpc * BPC_2026, tasa }));

export interface EntradaUruguay {
  salarioNominal: number;
  /** Cónyuge o concubino a cargo (sin cobertura SNIS propia). */
  conyugeACargo?: boolean;
  /** Hijos menores a cargo sin discapacidad. */
  hijos?: number;
  /** Fracción de la deducción por hijos que toma este contribuyente. */
  porcentajeDeduccionHijos?: 50 | 100;
}

export function tasaFonasa(nominal: number, hijos: number, conyuge: boolean): number {
  const superaUmbral = nominal > 2.5 * BPC_2026;
  const base = !superaUmbral ? 3 : hijos > 0 ? 6 : 4.5;
  return (base + (conyuge ? 2 : 0)) / 100;
}

export function calcularUruguay(e: EntradaUruguay) {
  const nominal = exigirRango(e.salarioNominal, 'Salario nominal');
  const hijos = Math.floor(exigirRango(e.hijos ?? 0, 'Hijos', 0, 20));
  const reparto = (e.porcentajeDeduccionHijos ?? 100) / 100;

  const jubilatorio = redondear(Math.min(nominal, TOPE_JUBILATORIO_2026) * TASA_JUBILATORIA);
  const frl = redondear(nominal * TASA_FRL);
  const fonasaTasa = tasaFonasa(nominal, hijos, e.conyugeACargo ?? false);
  const fonasa = redondear(nominal * fonasaTasa);

  const computable = nominal > 10 * BPC_2026 ? nominal * 1.06 : nominal;
  const impuestoEscala = impuestoProgresivo(computable, escala);
  const deducciones = jubilatorio + frl + fonasa + hijos * ((20 * BPC_2026) / 12) * reparto;
  const tasaDeduccion = nominal <= 15 * BPC_2026 ? 0.14 : 0.08;
  const irpf = redondear(Math.max(0, impuestoEscala - deducciones * tasaDeduccion));

  const totalDescuentos = redondear(jubilatorio + frl + fonasa + irpf);
  return {
    nominal, jubilatorio, frl, fonasa, fonasaTasa, irpf,
    computable: redondear(computable),
    deducciones: redondear(deducciones),
    tasaDeduccion,
    totalDescuentos,
    liquido: redondear(nominal - totalDescuentos),
  };
}
