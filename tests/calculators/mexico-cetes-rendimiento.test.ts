import { describe, expect, it } from 'vitest';
import { calcularCetes, precioCete } from '../../src/lib/calculators/mexico-cetes-rendimiento';

const base = { monto: 10000, tasa: 6.5, dias: 28 };

describe('México: rendimiento de CETES', () => {
  it('precio con año de 360 días y 7 decimales', () => {
    expect(precioCete(6.5, 28)).toBe(9.9496987); // 10 / (1 + 0,065 × 28/360)
    expect(precioCete(25, 360)).toBe(8); // 10 / 1,25
    expect(precioCete(0, 91)).toBe(10);
  });

  it('inversión a 28 días', () => {
    const r = calcularCetes(base);
    expect(r.titulos).toBe(1005);
    expect(r.invertido).toBe(9999.45); // 1005 × 9,9496987
    expect(r.remanente).toBe(0.55);
    expect(r.interesBruto).toBe(50.55); // 10 050 − 9 999,45
    expect(r.retencion).toBe(5.22); // 9 999,45 × 0,68 % × 28/365
    expect(r.interesNeto).toBe(45.33);
    expect(r.montoFinal).toBe(10045.33);
    expect(r.rendimientoNetoAnual).toBeCloseTo((45.33 / 10000) * (365 / 28) * 100, 10);
  });

  it('reinversión: compra títulos completos con el saldo neto', () => {
    const r = calcularCetes({ monto: 10000, tasa: 25, dias: 360, reinvertir: true, cantidadPlazos: 2 });
    // 1.º: 1 250 títulos, +2 500 − 67,07 = 12 432,93. 2.º: 1 554 títulos, +3 108 − 83,38.
    expect(r.interesBruto).toBe(5608);
    expect(r.retencion).toBe(150.45);
    expect(r.montoFinal).toBe(15457.55);
    expect(r.diasTotales).toBe(720);
    expect(r.titulos).toBe(1250);
  });

  it('sin reinversión ignora la cantidad de inversiones', () => {
    expect(calcularCetes({ ...base, cantidadPlazos: 12 }).plazos).toBe(1);
  });

  it('casos borde: monto menor a un título, monto cero y tasa cero', () => {
    const chico = calcularCetes({ ...base, monto: 9 });
    expect(chico).toMatchObject({ titulos: 0, invertido: 0, remanente: 9, montoFinal: 9, retencion: 0 });
    expect(calcularCetes({ ...base, monto: 0 }).rendimientoNetoAnual).toBe(0);
    // Con tasa cero la retención sobre el capital genera una pérdida: 10 000 × 0,68 % × 28/365 = 5,22.
    expect(calcularCetes({ ...base, tasa: 0 }).interesNeto).toBe(-5.22);
  });

  it('rechaza datos fuera de rango', () => {
    expect(() => calcularCetes({ ...base, monto: -1 })).toThrow(RangeError);
    expect(() => calcularCetes({ ...base, tasa: 101 })).toThrow(RangeError);
    expect(() => calcularCetes({ ...base, dias: 0 })).toThrow(RangeError);
    expect(() => calcularCetes({ ...base, dias: 28.5 })).toThrow(RangeError);
    expect(() => calcularCetes({ ...base, reinvertir: true, cantidadPlazos: 0 })).toThrow(RangeError);
  });
});
