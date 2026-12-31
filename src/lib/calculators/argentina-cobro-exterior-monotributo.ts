/**
 * Exportación de servicios cobrada en USD - Argentina (Monotributo).
 * VIGENCIA: verificado el 31/12/2026. Valores de Monotributo vigentes desde el 01/08/2026.
 * Fuentes oficiales:
 * - ARCA, categorías y cuotas: https://www.arca.gob.ar/monotributo/categorias.asp
 * - BCRA, Comunicación "A" 8481 (14/09/2026), exportación de servicios de personas humanas:
 *   https://www.bcra.gob.ar/SistemasFinancierosYdePagos/Regulaciones_exterior_y_cambios.asp
 * La Factura E está exenta de IVA. Ingresos Brutos depende de cada jurisdicción.
 */
import { calcularMonotributo, type EntradaMonotributo } from './argentina-monotributo';
import { exigirRango, redondear } from './util';

export interface EntradaCobroArgentina {
  /** Facturación mensual (USD). */
  montoUsd: number;
  tipoCambio: number;
  comisionPorcentaje: number;
  comisionFijaUsd: number;
  /** Alícuota de Ingresos Brutos (%). */
  iibb: number;
  condicion: EntradaMonotributo['condicion'];
}

export function calcularCobroArgentina(e: EntradaCobroArgentina) {
  const montoUsd = exigirRango(e.montoUsd, 'Monto facturado', 0, 1e9);
  const tipoCambio = exigirRango(e.tipoCambio, 'Tipo de cambio', 0.0001, 1e6);
  const porcentaje = exigirRango(e.comisionPorcentaje, 'Comisión (%)', 0, 100);
  const fija = exigirRango(e.comisionFijaUsd, 'Comisión fija');
  const alicuota = exigirRango(e.iibb, 'Ingresos Brutos (%)', 0, 10);

  const facturado = redondear(montoUsd * tipoCambio);
  const ingresoAnual = redondear(facturado * 12);
  // Lanza un error si el ingreso proyectado supera el tope de la categoría K.
  const mono = calcularMonotributo({
    actividad: 'servicios', condicion: e.condicion, ingresos: ingresoAnual,
    superficie: 0, energia: 0, alquileres: 0,
  });
  const comisiones = redondear(Math.min(montoUsd, (montoUsd * porcentaje) / 100 + fija) * tipoCambio);
  const iibb = redondear((facturado * alicuota) / 100);
  const neto = redondear(facturado - comisiones - iibb - mono.cuota);

  return {
    facturado, ingresoAnual, comisiones, iibb, neto,
    netoUsd: redondear(neto / tipoCambio),
    categoria: mono.categoria,
    cuota: mono.cuota,
    topeCategoria: mono.topeIngresos,
    margenAnual: mono.margenIngresos,
  };
}
