import { describe, expect, it } from 'vitest';
import { calcularIvaUruguay } from '../../src/lib/calculators/uruguay-iva';
import { motores } from '../../src/lib/calculators/registry';

const agregar = (importe: number, tasa = 22) => calcularIvaUruguay({ importe, tasa, incluyeIva: false });
const desglosar = (importe: number, tasa = 22) => calcularIvaUruguay({ importe, tasa, incluyeIva: true });

describe('Uruguay: IVA 22 % y 10 %', () => {
  it('agrega el IVA a un precio neto', () => {
    expect(agregar(1000)).toEqual({ subtotal: 1000, iva: 220, total: 1220, tasa: 22 });
    expect(agregar(1000, 10)).toEqual({ subtotal: 1000, iva: 100, total: 1100, tasa: 10 });
  });

  it('desglosa el IVA de un precio con impuesto', () => {
    expect(desglosar(1220)).toEqual({ subtotal: 1000, iva: 220, total: 1220, tasa: 22 });
    expect(desglosar(1100, 10)).toEqual({ subtotal: 1000, iva: 100, total: 1100, tasa: 10 });
  });

  it('redondea a centésimos y el desglose cuadra con el total', () => {
    // 100 / 1,22 = 81,9672; 100 / 1,10 = 90,9091; 999,99 / 1,22 = 819,6639
    expect(desglosar(100)).toMatchObject({ subtotal: 81.97, iva: 18.03, total: 100 });
    expect(desglosar(100, 10)).toMatchObject({ subtotal: 90.91, iva: 9.09, total: 100 });
    expect(desglosar(999.99)).toMatchObject({ subtotal: 819.66, iva: 180.33, total: 999.99 });
    // 99,99 x 22 % = 21,9978
    expect(agregar(99.99)).toMatchObject({ iva: 22, total: 121.99 });
  });

  it('importes muy pequeños, cero y grandes', () => {
    // 0,02 x 22 % = 0,0044; 0,03 x 22 % = 0,0066
    expect(agregar(0.02)).toMatchObject({ iva: 0, total: 0.02 });
    expect(agregar(0.03)).toMatchObject({ iva: 0.01, total: 0.04 });
    expect(agregar(0)).toMatchObject({ subtotal: 0, iva: 0, total: 0 });
    expect(desglosar(0, 10)).toMatchObject({ subtotal: 0, iva: 0, total: 0 });
    // 1.234.567,89 x 10 % = 123.456,789
    expect(agregar(1234567.89, 10)).toMatchObject({ iva: 123456.79, total: 1358024.68 });
  });

  it('rechaza importes y tasas no válidos', () => {
    expect(() => agregar(-1)).toThrow(RangeError);
    expect(() => agregar(Number.NaN)).toThrow(RangeError);
    expect(() => agregar(Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => agregar(1e12 + 1)).toThrow(RangeError);
    expect(() => agregar(100, 0)).toThrow(RangeError);
    expect(() => agregar(100, 21)).toThrow(RangeError);
  });

  it('el motor registrado destaca total o neto según la operación', () => {
    const correr = (importe: number, incluyeIva: boolean) => motores['uruguay-iva']({ importe, tasa: 22, incluyeIva });
    expect(correr(1000, false).principal).toMatchObject({ etiqueta: 'Total con IVA', valor: 1220 });
    expect(correr(1220, true).principal).toMatchObject({ etiqueta: 'Precio sin IVA', valor: 1000 });
  });
});
