import { describe, expect, it } from 'vitest';
import { calcularIva } from '../../src/lib/calculators/mexico-iva';
import { motores } from '../../src/lib/calculators/registry';

const agregar = (importe: number, tasa = 16) => calcularIva({ importe, tasa, incluyeIva: false });
const desglosar = (importe: number, tasa = 16) => calcularIva({ importe, tasa, incluyeIva: true });

describe('México: IVA 16 % y 8 % fronterizo', () => {
  it('agrega el IVA a un precio sin impuesto', () => {
    expect(agregar(1000)).toEqual({ subtotal: 1000, iva: 160, total: 1160, tasa: 16 });
    expect(agregar(1000, 8)).toEqual({ subtotal: 1000, iva: 80, total: 1080, tasa: 8 });
  });

  it('desglosa el IVA de un precio con impuesto', () => {
    expect(desglosar(1160)).toEqual({ subtotal: 1000, iva: 160, total: 1160, tasa: 16 });
    expect(desglosar(1080, 8)).toEqual({ subtotal: 1000, iva: 80, total: 1080, tasa: 8 });
  });

  it('redondea a centavos y el desglose cuadra con el total', () => {
    // 100 / 1,16 = 86,2069; 100 / 1,08 = 92,5926; 999,99 / 1,16 = 862,0603
    expect(desglosar(100)).toMatchObject({ subtotal: 86.21, iva: 13.79, total: 100 });
    expect(desglosar(100, 8)).toMatchObject({ subtotal: 92.59, iva: 7.41, total: 100 });
    expect(desglosar(999.99)).toMatchObject({ subtotal: 862.06, iva: 137.93, total: 999.99 });
    // 99,99 x 16 % = 15,9984
    expect(agregar(99.99)).toMatchObject({ iva: 16, total: 115.99 });
  });

  it('importes muy pequeños, cero y grandes', () => {
    // 0,03 x 16 % = 0,0048; 0,04 x 16 % = 0,0064
    expect(agregar(0.03)).toMatchObject({ iva: 0, total: 0.03 });
    expect(agregar(0.04)).toMatchObject({ iva: 0.01, total: 0.05 });
    expect(agregar(0)).toMatchObject({ subtotal: 0, iva: 0, total: 0 });
    expect(desglosar(0, 8)).toMatchObject({ subtotal: 0, iva: 0, total: 0 });
    // 1.234.567,89 x 8 % = 98.765,4312
    expect(agregar(1234567.89, 8)).toMatchObject({ iva: 98765.43, total: 1333333.32 });
  });

  it('rechaza importes y tasas no válidos', () => {
    expect(() => agregar(-1)).toThrow(RangeError);
    expect(() => agregar(Number.NaN)).toThrow(RangeError);
    expect(() => agregar(Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => agregar(1e12 + 1)).toThrow(RangeError);
    expect(() => agregar(100, 0)).toThrow(RangeError);
    expect(() => agregar(100, 11)).toThrow(RangeError);
  });

  it('el motor registrado destaca total o subtotal según la operación', () => {
    const correr = (importe: number, incluyeIva: boolean) => motores['mexico-iva']({ importe, tasa: 16, incluyeIva });
    expect(correr(1000, false).principal).toMatchObject({ etiqueta: 'Total con IVA', valor: 1160 });
    expect(correr(1160, true).principal).toMatchObject({ etiqueta: 'Precio sin IVA', valor: 1000 });
  });
});
