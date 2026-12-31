import { describe, expect, it } from 'vitest';
import { calcularPrecioVenta, type EntradaPrecioVenta } from '../../src/lib/calculators/ecommerce-precio-de-venta-margen';
import { motores } from '../../src/lib/calculators/registry';
import { calculadoras } from '../../src/data/calculators';

const base: EntradaPrecioVenta = {
  costoProducto: 60, envio: 15, empaque: 5, iva: 25, comision: 4, comisionFija: 4, margen: 20, tipoCambio: 40,
};
const calc = (extra: Partial<EntradaPrecioVenta> = {}) => calcularPrecioVenta({ ...base, ...extra });
const ficha = calculadoras.find((c) => c.slug === 'ecommerce-precio-de-venta-margen')!;
const iniciales = Object.fromEntries(ficha.campos.map((c) => [c.id, c.valor]));
const motor = motores['ecommerce-precio-de-venta-margen']!;

describe('precio de venta y margen', () => {
  it('despeja el precio', () => {
    // C + f = 84; (0,8 / 1,25) - 0,04 = 0,6; P = 140; venta = 112; comisión = 9,6.
    expect(calc()).toEqual({
      precio: 140, precioUsd: 3.5, ventaSinIva: 112, iva: 28, comisionTotal: 9.6, costosTotales: 89.6,
      ganancia: 22.4, gananciaUsd: 0.56, margenNeto: 20, markup: 40,
    });
  });

  it('admite ceros', () => {
    const r = calc({ costoProducto: 0, envio: 0, empaque: 0, comisionFija: 0 });
    expect(r).toMatchObject({ precio: 0, ganancia: 0, margenNeto: 0, markup: null });
    expect(calc({ iva: 0, comision: 0, comisionFija: 0, margen: 0 }).precio).toBe(80);
  });

  it('rechaza denominadores no positivos y rangos inválidos', () => {
    expect(() => calc({ margen: 100 })).toThrow(RangeError);
    // (0,8 / 1,25) - 0,64 = 0
    expect(() => calc({ comision: 64 })).toThrow(RangeError);
    expect(() => calc({ comision: 70 })).toThrow(RangeError);
    for (const malo of [{ costoProducto: -1 }, { iva: 101 }, { margen: -1 }, { tipoCambio: 0 }, { envio: NaN }]) {
      expect(() => calc(malo)).toThrow(RangeError);
    }
  });

  it('el motor registrado usa la moneda elegida y muestra dólares', () => {
    const r = motor(iniciales);
    expect(r.principal.moneda).toBe('UYU');
    expect(r.filas.some((f) => f.moneda === 'USD')).toBe(true);
  });

  it('con USD ignora el campo de tipo de cambio', () => {
    expect(motor({ ...iniciales, moneda: 6, tipoCambio: 40 })).toEqual(motor({ ...iniciales, moneda: 6, tipoCambio: 1 }));
  });
});
