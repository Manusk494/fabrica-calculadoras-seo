import { describe, expect, it } from 'vitest';
import { calcularIvaEspana } from '../../src/lib/calculators/espana-iva';
import { motores } from '../../src/lib/calculators/registry';

const agregar = (importe: number, tipo = 21) => calcularIvaEspana({ importe, tipo, incluyeIva: false });
const desglosar = (importe: number, tipo = 21) => calcularIvaEspana({ importe, tipo, incluyeIva: true });

describe('España: IVA 21 %, 10 % y 4 %', () => {
  it('agrega el IVA a una base imponible', () => {
    expect(agregar(1000)).toEqual({ base: 1000, cuota: 210, total: 1210, tipo: 21 });
    expect(agregar(1000, 10)).toEqual({ base: 1000, cuota: 100, total: 1100, tipo: 10 });
    expect(agregar(1000, 4)).toEqual({ base: 1000, cuota: 40, total: 1040, tipo: 4 });
  });

  it('desglosa el IVA de un precio con impuesto', () => {
    expect(desglosar(1210)).toEqual({ base: 1000, cuota: 210, total: 1210, tipo: 21 });
    expect(desglosar(1100, 10)).toEqual({ base: 1000, cuota: 100, total: 1100, tipo: 10 });
    expect(desglosar(1040, 4)).toEqual({ base: 1000, cuota: 40, total: 1040, tipo: 4 });
  });

  it('redondea a céntimos y el desglose cuadra con el total', () => {
    // 100 / 1,21 = 82,6446; 100 / 1,10 = 90,9091; 100 / 1,04 = 96,1538; 999,99 / 1,21 = 826,4380
    expect(desglosar(100)).toMatchObject({ base: 82.64, cuota: 17.36, total: 100 });
    expect(desglosar(100, 10)).toMatchObject({ base: 90.91, cuota: 9.09, total: 100 });
    expect(desglosar(100, 4)).toMatchObject({ base: 96.15, cuota: 3.85, total: 100 });
    expect(desglosar(999.99)).toMatchObject({ base: 826.44, cuota: 173.55, total: 999.99 });
    // 99,99 x 21 % = 20,9979
    expect(agregar(99.99)).toMatchObject({ cuota: 21, total: 120.99 });
  });

  it('importes muy pequeños, cero y grandes', () => {
    // 0,02 x 21 % = 0,0042; 0,03 x 21 % = 0,0063
    expect(agregar(0.02)).toMatchObject({ cuota: 0, total: 0.02 });
    expect(agregar(0.03)).toMatchObject({ cuota: 0.01, total: 0.04 });
    expect(agregar(0)).toMatchObject({ base: 0, cuota: 0, total: 0 });
    expect(desglosar(0, 4)).toMatchObject({ base: 0, cuota: 0, total: 0 });
    // 1.234.567,89 x 4 % = 49.382,7156
    expect(agregar(1234567.89, 4)).toMatchObject({ cuota: 49382.72, total: 1283950.61 });
  });

  it('rechaza importes y tipos no válidos', () => {
    expect(() => agregar(-1)).toThrow(RangeError);
    expect(() => agregar(Number.NaN)).toThrow(RangeError);
    expect(() => agregar(Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => agregar(1e12 + 1)).toThrow(RangeError);
    expect(() => agregar(100, 0)).toThrow(RangeError);
    expect(() => agregar(100, 16)).toThrow(RangeError);
  });

  it('el motor registrado destaca total o base según la operación', () => {
    const correr = (importe: number, incluyeIva: boolean) => motores['espana-iva']({ importe, tipo: 21, incluyeIva });
    expect(correr(1000, false).principal).toMatchObject({ etiqueta: 'Total con IVA', valor: 1210 });
    expect(correr(1210, true).principal).toMatchObject({ etiqueta: 'Base imponible (sin IVA)', valor: 1000 });
  });
});
