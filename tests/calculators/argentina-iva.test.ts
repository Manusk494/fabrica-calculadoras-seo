import { describe, expect, it } from 'vitest';
import { calcularIvaArgentina } from '../../src/lib/calculators/argentina-iva';
import { motores } from '../../src/lib/calculators/registry';

const agregar = (importe: number, tasa = 21) => calcularIvaArgentina({ importe, tasa, incluyeIva: false });
const desglosar = (importe: number, tasa = 21) => calcularIvaArgentina({ importe, tasa, incluyeIva: true });

describe('Argentina: IVA 21 %, 10,5 % y 27 %', () => {
  it('agrega el IVA a un precio neto', () => {
    expect(agregar(1000)).toEqual({ subtotal: 1000, iva: 210, total: 1210, tasa: 21 });
    expect(agregar(1000, 10.5)).toEqual({ subtotal: 1000, iva: 105, total: 1105, tasa: 10.5 });
    expect(agregar(1000, 27)).toEqual({ subtotal: 1000, iva: 270, total: 1270, tasa: 27 });
  });

  it('desglosa el IVA de un precio final', () => {
    expect(desglosar(1210)).toEqual({ subtotal: 1000, iva: 210, total: 1210, tasa: 21 });
    expect(desglosar(1105, 10.5)).toEqual({ subtotal: 1000, iva: 105, total: 1105, tasa: 10.5 });
    expect(desglosar(1270, 27)).toEqual({ subtotal: 1000, iva: 270, total: 1270, tasa: 27 });
  });

  it('redondea a centavos y el desglose cuadra con el total', () => {
    // 100 / 1,21 = 82,6446; 100 / 1,105 = 90,4977; 100 / 1,27 = 78,7402
    expect(desglosar(100)).toMatchObject({ subtotal: 82.64, iva: 17.36, total: 100 });
    expect(desglosar(100, 10.5)).toMatchObject({ subtotal: 90.5, iva: 9.5, total: 100 });
    expect(desglosar(100, 27)).toMatchObject({ subtotal: 78.74, iva: 21.26, total: 100 });
    // 999,99 / 1,21 = 826,4380; 99,99 x 21 % = 20,9979
    expect(desglosar(999.99)).toMatchObject({ subtotal: 826.44, iva: 173.55, total: 999.99 });
    expect(agregar(99.99)).toMatchObject({ iva: 21, total: 120.99 });
  });

  it('redondea los medios centavos hacia arriba', () => {
    // 3 x 10,5 % = 0,315; 1.001 x 10,5 % = 105,105
    expect(agregar(3, 10.5)).toMatchObject({ iva: 0.32, total: 3.32 });
    expect(agregar(1001, 10.5)).toMatchObject({ iva: 105.11, total: 1106.11 });
  });

  it('importes muy pequeños, cero y grandes', () => {
    // 0,02 x 21 % = 0,0042; 0,03 x 21 % = 0,0063
    expect(agregar(0.02)).toMatchObject({ iva: 0, total: 0.02 });
    expect(agregar(0.03)).toMatchObject({ iva: 0.01, total: 0.04 });
    expect(agregar(0)).toMatchObject({ subtotal: 0, iva: 0, total: 0 });
    expect(desglosar(0, 27)).toMatchObject({ subtotal: 0, iva: 0, total: 0 });
    // 1.234.567,89 x 10,5 % = 129.629,62845
    expect(agregar(1234567.89, 10.5)).toMatchObject({ iva: 129629.63, total: 1364197.52 });
  });

  it('rechaza importes y alícuotas no válidos', () => {
    expect(() => agregar(-1)).toThrow(RangeError);
    expect(() => agregar(Number.NaN)).toThrow(RangeError);
    expect(() => agregar(Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => agregar(1e12 + 1)).toThrow(RangeError);
    expect(() => agregar(100, 0)).toThrow(RangeError);
    expect(() => agregar(100, 16)).toThrow(RangeError);
  });

  it('el motor registrado destaca precio final o neto según la operación', () => {
    const correr = (importe: number, incluyeIva: boolean) => motores['argentina-iva']({ importe, tasa: 21, incluyeIva });
    expect(correr(1000, false).principal).toMatchObject({ etiqueta: 'Precio final con IVA', valor: 1210 });
    expect(correr(1210, true).principal).toMatchObject({ etiqueta: 'Precio neto sin IVA', valor: 1000 });
  });
});
