import { describe, expect, it } from 'vitest';
import { calcularEspana, minimoDescendientes, reduccionTrabajo } from '../../src/lib/calculators/espana-sueldo-neto-irpf';

describe('España: sueldo neto', () => {
  it('SMI 2026 (17.094 €): IRPF casi nulo tras la deducción', () => {
    const r = calcularEspana({ brutoAnual: 17094, pagas: 14 });
    expect(r.seguridadSocial).toBe(1111.11);
    expect(r.irpf).toBe(0);
  });

  it('ingreso bajo exento', () => {
    expect(calcularEspana({ brutoAnual: 12000, pagas: 12 }).irpf).toBe(0);
  });

  it('ingreso medio: 30.000', () => {
    // SS 1.950; base 30000-1950-2000 = 26.050; cuota 5.980,50 - 1.054,50
    const r = calcularEspana({ brutoAnual: 30000, pagas: 12 });
    expect(r.seguridadSocial).toBe(1950);
    expect(r.irpf).toBe(4926);
    expect(r.netoAnual).toBe(23124);
    expect(r.netoPorPaga).toBe(1927);
  });

  it('ingreso alto: base máxima y solidaridad', () => {
    const r = calcularEspana({ brutoAnual: 120000, pagas: 12 });
    // Exceso mensual 4.898,80: 510,12×0,19 % + 2.040,48×0,21 % + 2.348,20×0,24 %
    expect(r.solidaridad).toBeCloseTo((510.12 * 0.0019 + 2040.48 * 0.0021 + 2348.2 * 0.0024) * 12, 1);
    expect(r.seguridadSocial).toBeCloseTo(5101.2 * 12 * 0.065 + r.solidaridad, 1);
  });

  it('tramos de la reducción del art. 20', () => {
    expect(reduccionTrabajo(14852)).toBe(7302);
    expect(reduccionTrabajo(17673.52)).toBeCloseTo(2364.34, 2);
    expect(reduccionTrabajo(19747.5)).toBe(0);
  });

  it('hijos: mínimos y menor IRPF', () => {
    expect(minimoDescendientes(4, 1)).toBe(2400 + 2700 + 4000 + 4500 + 2800);
    const sin = calcularEspana({ brutoAnual: 40000, pagas: 12 });
    const con = calcularEspana({ brutoAnual: 40000, pagas: 12, hijos: 2 });
    expect(sin.irpf - con.irpf).toBeCloseTo(5100 * 0.5 * 0.19, 2);
  });

  it('12 y 14 pagas dan el mismo neto anual', () => {
    const a = calcularEspana({ brutoAnual: 35000, pagas: 12 });
    const b = calcularEspana({ brutoAnual: 35000, pagas: 14 });
    expect(a.netoAnual).toBe(b.netoAnual);
    expect(b.netoPorPaga).toBeLessThan(a.netoPorPaga);
  });

  it('bruto - descuentos = neto', () => {
    for (const brutoAnual of [0, 16000, 18500, 22000, 60000, 400000]) {
      const r = calcularEspana({ brutoAnual, pagas: 12 });
      expect(r.bruto - r.seguridadSocial - r.irpf).toBeCloseTo(r.netoAnual, 2);
    }
  });

  it('rechaza más menores de 3 que hijos', () => {
    expect(() => calcularEspana({ brutoAnual: 30000, pagas: 12, hijos: 0, hijosMenoresDeTres: 1 })).toThrow(RangeError);
  });
});
