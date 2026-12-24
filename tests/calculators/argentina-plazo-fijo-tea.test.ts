import { describe, expect, it } from 'vitest';
import { calcularPlazoFijo } from '../../src/lib/calculators/argentina-plazo-fijo-tea';

const base = { capital: 1_000_000, tna: 36.5, dias: 30 };

describe('Argentina: plazo fijo', () => {
  it('interés simple de un período', () => {
    const r = calcularPlazoFijo(base); // 36,5 % × 30/365 = 3 %
    expect(r.interes).toBe(30000);
    expect(r.montoFinal).toBe(1_030_000);
    expect(r.rendimientoEfectivo).toBeCloseTo(3, 10);
    expect(r.tem).toBeCloseTo(3, 10);
    expect(r.tea).toBeCloseTo((1.03 ** (365 / 30) - 1) * 100, 10);
  });

  it('TEA > TNA con plazos menores a 365 días e igual a 365', () => {
    for (const dias of [30, 60, 180, 364]) expect(calcularPlazoFijo({ ...base, dias }).tea).toBeGreaterThan(36.5);
    expect(calcularPlazoFijo({ ...base, dias: 365 }).tea).toBeCloseTo(36.5, 10);
  });

  it('renovación capitaliza intereses', () => {
    const r = calcularPlazoFijo({ ...base, renovar: true, cantidadPlazos: 3 });
    expect(r.montoFinal).toBe(1_092_727);
    expect(r.diasTotales).toBe(90);
  });

  it('sin renovación ignora la cantidad de plazos', () => {
    expect(calcularPlazoFijo({ ...base, cantidadPlazos: 12 }).plazos).toBe(1);
  });

  it('casos borde: capital o tasa cero, montos grandes', () => {
    expect(calcularPlazoFijo({ ...base, capital: 0 }).montoFinal).toBe(0);
    expect(calcularPlazoFijo({ ...base, tna: 0 }).interes).toBe(0);
    const r = calcularPlazoFijo({ ...base, capital: 5_000_000_000 });
    expect(r.montoFinal - r.capital).toBeCloseTo(r.interes, 2);
  });

  it('exige plazo entero de al menos 30 días', () => {
    expect(() => calcularPlazoFijo({ ...base, dias: 29 })).toThrow(RangeError);
    expect(() => calcularPlazoFijo({ ...base, dias: 30.5 })).toThrow(RangeError);
  });
});
