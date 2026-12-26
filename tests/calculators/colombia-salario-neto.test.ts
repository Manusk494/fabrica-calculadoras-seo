import { describe, expect, it } from 'vitest';
import {
  MINIMO_INTEGRAL_2026, SMMLV_2026, UVT_2026,
  calcularColombia, retencionArt383, tasaFondoSolidaridad,
} from '../../src/lib/calculators/colombia-salario-neto';

describe('calcularColombia (2026)', () => {
  it('salario mínimo: suma auxilio, descuenta 8 % y no retiene', () => {
    const r = calcularColombia({ salario: 1750905 });
    expect(r.auxilio).toBe(249095);
    expect(r.salud).toBe(70036.2);
    expect(r.pension).toBe(70036.2);
    expect(r.fsp).toBe(0);
    expect(r.retencion).toBe(0);
    expect(r.neto).toBe(1859927.6);
  });

  it('10 millones: FSP 1 % y tramo del 19 %', () => {
    // Base: 10.000.000 - 900.000 = 9.100.000; menos 25 % = 6.825.000.
    // (6.825.000 - 95 × 52.374) × 19 % = 351.399,30
    const r = calcularColombia({ salario: 10_000_000 });
    expect(r.fsp).toBe(100000);
    expect(r.base).toBe(6825000);
    expect(r.retencion).toBe(351399.3);
    expect(r.neto).toBe(8748600.7);
  });

  it('20 millones con dependientes: topes de 32 UVT y 790 UVT/12', () => {
    // Dependientes 1.675.968; exenta 3.447.955; base 13.076.077.
    // (13.076.077 - 150 × 52.374) × 28 % + 10 × 52.374 = 1.985.333,56
    const r = calcularColombia({ salario: 20_000_000, dependientes: true });
    expect(r.deducciones).toBe(1675968);
    expect(r.rentaExenta).toBe(3447955);
    expect(r.base).toBe(13076077);
    expect(r.retencion).toBe(1985333.56);
    expect(r.neto).toBe(16214666.44);
  });

  it('limita deducciones y exenta al 40 %', () => {
    // 40 % de 9.100.000 = 3.640.000; base 5.460.000.
    const r = calcularColombia({ salario: 10_000_000, dependientes: true, interesesVivienda: 3_000_000 });
    expect(r.beneficios).toBe(3640000);
    expect(r.retencion).toBe(92049.3);
  });

  it('topa medicina prepagada en 16 UVT e intereses en 100 UVT', () => {
    const r = calcularColombia({ salario: 40_000_000, medicinaPrepagada: 2_000_000, interesesVivienda: 9_000_000 });
    expect(r.deducciones).toBe(116 * UVT_2026);
    // 1.340 UVT / 12 = 5.848.430
    expect(r.beneficios).toBe(5848430);
  });

  it('salario integral: cotiza sobre el 70 % y no tiene auxilio', () => {
    // (24.662.045 - 360 × 52.374) × 33 % + 69 × 52.374 = 5.530.249,65
    const r = calcularColombia({ salario: 30_000_000, salarioIntegral: true });
    expect(r.ibc).toBe(21000000);
    expect(r.auxilio).toBe(0);
    expect(r.retencion).toBe(5530249.65);
    expect(r.neto).toBe(22579750.35);
  });

  it('topa la cotización en 25 SMMLV con FSP del 2 %', () => {
    const r = calcularColombia({ salario: 100_000_000 });
    expect(r.ibc).toBe(43772625);
    expect(r.salud).toBe(1750905);
    expect(r.fsp).toBe(875452.5);
  });

  it('auxilio de transporte solo hasta 2 SMMLV inclusive', () => {
    expect(calcularColombia({ salario: 2 * SMMLV_2026 }).auxilio).toBe(249095);
    expect(calcularColombia({ salario: 2 * SMMLV_2026 + 1 }).auxilio).toBe(0);
  });

  it('rechaza importes inválidos', () => {
    expect(() => calcularColombia({ salario: SMMLV_2026 - 1 })).toThrow(RangeError);
    expect(() => calcularColombia({ salario: MINIMO_INTEGRAL_2026 - 1, salarioIntegral: true })).toThrow(RangeError);
    expect(() => calcularColombia({ salario: NaN })).toThrow(RangeError);
    expect(() => calcularColombia({ salario: 5_000_000, interesesVivienda: -1 })).toThrow(RangeError);
  });
});

describe('tablas', () => {
  it('escalones del Fondo de Solidaridad Pensional', () => {
    const casos = [[3.99, 0], [4, 0.01], [16, 0.012], [17, 0.014], [18, 0.016], [19, 0.018], [20, 0.018], [20.01, 0.02]];
    for (const [s, tasa] of casos) expect(tasaFondoSolidaridad(s * SMMLV_2026)).toBe(tasa);
  });

  it('art. 383: límites y cuotas fijas', () => {
    expect(retencionArt383(95 * UVT_2026)).toBe(0);
    expect(retencionArt383(150 * UVT_2026)).toBe(547308.3); // 55 × 19 % UVT
    expect(retencionArt383(1000 * UVT_2026)).toBeCloseTo((55 * 0.37 + 268) * UVT_2026, 2); // 1.000 UVT
    expect(retencionArt383(2400 * UVT_2026)).toBeCloseTo((100 * 0.39 + 770) * UVT_2026, 2);
  });
});
