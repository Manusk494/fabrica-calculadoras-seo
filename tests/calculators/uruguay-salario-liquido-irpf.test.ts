import { describe, expect, it } from 'vitest';
import { BPC_2026, calcularUruguay, tasaFonasa } from '../../src/lib/calculators/uruguay-salario-liquido-irpf';

describe('Uruguay: salario líquido', () => {
  it('sueldo bajo (hasta 2,5 BPC): FONASA 3 % y sin IRPF, aun con hijos', () => {
    const r = calcularUruguay({ salarioNominal: 17000, hijos: 2 });
    expect(r.fonasaTasa).toBe(0.03);
    expect(r.irpf).toBe(0);
    expect(r.liquido).toBe(13923); // 17000 - 2550 - 17 - 510
  });

  it('tasas FONASA según familia', () => {
    const alto = 3 * BPC_2026;
    expect(tasaFonasa(alto, 0, false)).toBe(0.045);
    expect(tasaFonasa(alto, 1, false)).toBe(0.06);
    expect(tasaFonasa(alto, 0, true)).toBe(0.065);
    expect(tasaFonasa(alto, 1, true)).toBe(0.08);
    expect(tasaFonasa(2.5 * BPC_2026, 0, true)).toBe(0.05);
  });

  it('en el mínimo no imponible (7 BPC) no hay IRPF', () => {
    expect(calcularUruguay({ salarioNominal: 48048 }).irpf).toBe(0);
  });

  it('sueldo medio: 80.000 (con incremento del 6 %)', () => {
    // computable 84.800; escala 2.059,20 + 2.424 = 4.483,20; deducciones 15.680 × 14 % = 2.195,20
    const r = calcularUruguay({ salarioNominal: 80000 });
    expect(r.computable).toBe(84800);
    expect(r.irpf).toBe(2288);
    expect(r.liquido).toBe(62032);
  });

  it('sueldo alto: 200.000 usa deducción al 8 %', () => {
    // computable 212.000; escala 33.633,60 ; deducciones 39.200 × 8 % = 3.136
    const r = calcularUruguay({ salarioNominal: 200000 });
    expect(r.tasaDeduccion).toBe(0.08);
    expect(r.irpf).toBeCloseTo(2059.2 + 5148 + 24710.4 + 6080 * 0.25 - 3136, 2);
  });

  it('aplica el tope jubilatorio', () => {
    expect(calcularUruguay({ salarioNominal: 500000 }).jubilatorio).toBe(43325.4);
  });

  it('los hijos reducen el IRPF y el 50 % reduce la mitad', () => {
    const uno = calcularUruguay({ salarioNominal: 80000, hijos: 1 });
    const medio = calcularUruguay({ salarioNominal: 80000, hijos: 1, porcentajeDeduccionHijos: 50 });
    expect(uno.irpf).toBeLessThan(medio.irpf);
  });

  it('nominal - descuentos = líquido', () => {
    for (const salarioNominal of [0, 25000, 68640, 68641, 102960, 350000, 900000]) {
      const r = calcularUruguay({ salarioNominal });
      expect(r.nominal - r.jubilatorio - r.frl - r.fonasa - r.irpf).toBeCloseTo(r.liquido, 2);
    }
  });

  it('rechaza entradas inválidas', () => {
    expect(() => calcularUruguay({ salarioNominal: -1 })).toThrow(RangeError);
    expect(() => calcularUruguay({ salarioNominal: NaN })).toThrow(RangeError);
  });
});
